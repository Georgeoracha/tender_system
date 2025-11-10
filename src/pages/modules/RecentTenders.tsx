import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw, ExternalLink } from "lucide-react";

interface TenderRow {
  id: number;
  title: string;
  url: string;
  source?: string | null;
  snippet?: string | null;
  published_at?: string | null;
  fetched_at?: string | null;
}

const API_BASE = "http://localhost/tender-horizon-suite-main/tender-horizon-suite-main/api";

const RecentTenders = () => {
  const [tenders, setTenders] = useState<TenderRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStored = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/get_recent_tenders.php?limit=200`);
      const data = await res.json();
      if (Array.isArray(data)) setTenders(data);
      else setError(typeof data === "object" && data?.error ? data.error : "Unexpected response");
    } catch (err) {
      console.error(err);
      setError("Failed to load tenders from server.");
    } finally {
      setLoading(false);
    }
  };

  // Trigger backend fetch worker then load stored tenders.
  const refreshAndFetch = async (runFetcher = true) => {
    setError(null);
    try {
      if (runFetcher) {
        setUpdating(true);
        // call fetch_recent_tenders.php which inserts new rows into DB
        await fetch(`${API_BASE}/fetch_recent_tenders.php`, { method: "GET", cache: "no-store" })
          .then((r) => r.json())
          .catch((e) => {
            console.warn("fetch_recent_tenders returned error", e);
          });
        setUpdating(false);
      }
      await loadStored();
    } catch (err) {
      console.error(err);
      setError("Failed to refresh tenders.");
      setUpdating(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    // automatically fetch on page load (requirement)
    refreshAndFetch(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex min-h-screen w-full bg-slate-50">
      <DashboardSidebar />
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-6xl mx-auto">
          <header className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Recent Active Tenders</h1>
              <p className="text-sm text-slate-500 mt-1">Automatically fetched HR & Information Systems tenders from configured sources.</p>
            </div>

            <div className="flex items-center gap-3">
              <Button onClick={() => refreshAndFetch(true)} className="inline-flex items-center gap-2">
                {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Refresh & Search
              </Button>
              <Button onClick={() => refreshAndFetch(false)} variant="outline" className="inline-flex items-center gap-2">
                <RefreshCw className="h-4 w-4" /> Reload
              </Button>
            </div>
          </header>

          {error && <div className="mb-4 text-sm text-red-600">{error}</div>}

          {loading ? (
            <div className="py-10 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></div>
          ) : tenders.length === 0 ? (
            <Card className="p-6">
              <CardContent>
                <div className="text-center text-slate-600">No tenders found. Verify feed sources in <code>recent tenders</code>.</div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {tenders.map((t) => (
                <Card key={t.id} className="p-4">
                  <CardHeader className="flex justify-between items-start gap-4 p-0">
                    <div className="min-w-0">
                      <CardTitle className="text-base font-semibold truncate">{t.title}</CardTitle>
                      <div className="text-xs text-slate-500 mt-1 truncate">
                        {t.source ? `${t.source} • ` : ""}{t.published_at ? new Date(t.published_at).toLocaleString() : `fetched ${t.fetched_at ? new Date(t.fetched_at).toLocaleString() : "unknown"}`}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <a href={t.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-sky-600 hover:underline">
                        <ExternalLink className="h-4 w-4" /> View
                      </a>
                    </div>
                  </CardHeader>

                  {t.snippet && <CardContent className="pt-2"><p className="text-sm text-slate-700">{t.snippet}</p></CardContent>}
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default RecentTenders;