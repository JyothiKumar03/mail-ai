type TAppError = Error & {
  status_code?: number;
};

export const throw_error = (message: string, status_code = 500): never => {
  const error = new Error(message) as TAppError;
  error.status_code = status_code;
  throw error;
};
