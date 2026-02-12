import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function MailSettingsPage() {
  return (
    <Card className="max-w-3xl border border-border/80 bg-white/90 shadow-[0_20px_60px_rgba(244,114,182,0.08)]">
      <CardHeader>
        <CardTitle className="font-display text-2xl">Settings</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Mail settings will live here.
      </CardContent>
    </Card>
  );
}
