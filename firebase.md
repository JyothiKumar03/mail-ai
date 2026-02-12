  Overview

  1. The web app signs the user in with Firebase Auth (Google, Microsoft, or
     email/password).
  2. Firebase issues an ID token.
  3. Every API request includes Authorization: Bearer <idToken>.
  4. The API verifies the token with Firebase Admin and loads the app user from
     Mongo.
  5. The API returns a filtered user profile to the FE (/auth/login), which
     becomes the app session.

  ———

  Frontend (apps/web)

  Firebase client initialization

  - File: apps/web/src/services/firebase.ts

  import { initializeApp } from 'firebase/app'
  import { getAuth } from 'firebase/auth'
  import { env } from '@/constants/env'

  const firebaseConfig = {
    apiKey: env.firebaseApiKey,
    authDomain: env.firebaseAuthDomain,
    projectId: env.firebaseProjectId,
    storageBucket: env.firebaseStorageBucket,
    messagingSenderId: env.firebaseMessagingSenderId,
    appId: env.firebaseAppId
  }

  const app = initializeApp(firebaseConfig)
  const auth = getAuth(app)
  export { auth }

  - Config is pulled from env in apps/web/src/constants/env.ts
    (NEXT_PUBLIC_FIREBASE_*).

  Sign‑in methods

  - File: apps/web/src/hooks/custom/use-firebase.ts

  import {
    GoogleAuthProvider,
    OAuthProvider,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut
  } from 'firebase/auth'
  import { auth } from '@/services/firebase'

  export const useFirebase = () => ({
    googleSignIn: async () => {
      await signInWithPopup(auth, new GoogleAuthProvider())
    },
    emailPasswordSignIn: async (email: string, password: string) => {
      await signInWithEmailAndPassword(auth, email, password)
    },
    microsoftSignIn: async () => {
      const provider = new OAuthProvider('microsoft.com')
      provider.addScope('User.Read')
      provider.addScope('profile')
      provider.addScope('email')
      await signInWithPopup(auth, provider)
    },
    logout: async () => {
      await signOut(auth)
    }
  })

  - Used by the login page: apps/web/src/app/(auth)/log-in/page.tsx.

  Session bootstrap after Firebase login

  - File: apps/web/src/providers/auth-provider.tsx

  import { onAuthStateChanged, signOut } from 'firebase/auth'
  import { api } from '@/lib/api'
  import { auth } from '@/services/firebase'

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser && !session.user) {
        const token = await firebaseUser.getIdToken()
        const response = await api.get('/auth/login')
        setSession({ user: response.data, token, loading: false })
      } else {
        setSession({ user: null, token: null, loading: false })
      }
    })
    return unsubscribe
  }, [])

  - api.get('/auth/login') requires a valid Firebase ID token; the request will
    include it via the interceptor below.

  Attach Firebase ID token to every API request

  - File: apps/web/src/lib/api.ts

  import { getIdToken } from 'firebase/auth'
  import { auth } from '@/services/firebase'

  api.interceptors.request.use(async (config) => {
    const idToken = auth.currentUser ? await getIdToken(auth.currentUser) : null
    if (idToken && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${idToken}`
    }
    return config
  })

  - Same pattern is used for the AI and Email AI clients:
      - apps/web/src/lib/ai.ts
      - apps/web/src/lib/email-ai.ts

  Route protection

  - Private routes redirect to /log-in if session.user is missing:
      - apps/web/src/app/(private)/layout.tsx
  - Permission checks use session.user.role:
      - apps/web/src/components/shared/permission-guard.tsx

  ———

  Backend (apps/api)

  Firebase Admin initialization

  - File: apps/api/src/service/firebase.ts

  import { credential } from 'firebase-admin'
  import { initializeApp } from 'firebase-admin/app'
  import { getAuth } from 'firebase-admin/auth'
  import { env } from '@/constants/env'

  const config_path = path.resolve(env.firebase_config_path)
  const { default: service_account } = await import(config_path)

  const firebase_app = initializeApp({
    credential: credential.cert(service_account)
  })

  export default () => getAuth(firebase_app)

  - FIREBASE_CONFIG_PATH points to a service account JSON.

  Authentication middleware

  - File: apps/api/src/middlewares/authentication.ts

  import auth from '@/service/firebase'

  export const is_authenticated = async (req, res, next) => {
    const id_token = req.headers.authorization?.split(' ')[1]
    if (!id_token) throw_error('Invalid token provided', 401)

    const decoded_token = await auth().verifyIdToken(id_token)

    const db_user = await mg.user
      .findOne({ email: decoded_token.email, is_deleted: false })
      .populate('organization')
      .populate('team')

    if (!db_user) {
      throw_error('Access denied. Please ask the admin to give you access.',
  401)
    }

    req.user = db_user
    next()
  }

  - The token is verified with Firebase Admin.
  - The user is resolved by email in Mongo (@sales-os/db), then attached to
    req.user.
  - Express types are extended in apps/api/src/types/express.d.ts so req.user is
    typed.

  Login endpoint

  - Routes: apps/api/src/routes/auth.ts

  const router = Router()
  router.use(is_authenticated)
  router.get('/login', sign_in)

  - Controller: apps/api/src/controllers/auth/sign-in.ts

  export const sign_in = async (req, res) => {
    const filtered_user = filter_login_response(req.user)
    res.status(200).json({ message: 'Login successful', data: filtered_user })
  }

  - This endpoint doesn’t sign into Firebase; it validates the ID token and
    returns the app user profile.

  All protected routes use the same middleware

  - Example: apps/api/src/routes/user.ts, apps/api/src/routes/organization.ts,
    etc.

  router.use(is_authenticated)

  Local dev bypass (optional)

  - SKIP_AUTH=true in apps/api/src/constants/env.ts causes the middleware to
    synthesize a demo org/team/user and skip Firebase verification.

  ———

  Packages used by auth

  - @sales-os/shared supplies the shared user/org/team types used in the login
    response:
      - apps/web/src/types/auth.ts builds TLoginResponse from shared types.
  - @sales-os/db is used in the API middleware to load the user from Mongo.

  ———

  End‑to‑end sequence (actual runtime behavior)

  1. User clicks sign‑in on the FE (apps/web/src/app/(auth)/log-in/page.tsx).
  2. Firebase client SDK signs the user in and sets auth.currentUser.
  3. AuthProvider sees the Firebase user and calls firebaseUser.getIdToken().
  4. FE calls GET /api/v1/auth/login; interceptor attaches Authorization: Bearer
     <idToken>.
  5. API middleware verifies the token with Firebase Admin, finds the user in
     Mongo by email, and sets req.user.
  6. API returns a filtered user record (TLoginResponse); FE stores it in
     session state.
  7. All subsequent FE requests automatically include a fresh ID token via the
     Axios interceptors.

  ———

  If you want this as a formal doc in-repo (e.g., docs/firebase-auth.md) I can
  assemble it with the same content and cross‑links. If you want it, tell me
  where to place it.

 
