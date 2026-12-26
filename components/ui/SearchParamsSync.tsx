"use client";

import { Suspense, useEffect, useEffectEvent } from "react";
import { useSearchParams } from "next/navigation";

type OnChange = (params: URLSearchParams) => void;

function Sync({ onChange }: { onChange: OnChange }) {
  const query = useSearchParams().toString();
  const notify = useEffectEvent(onChange);
  useEffect(() => {
    notify(new URLSearchParams(query));
  }, [query]);
  return null;
}

/** Reports the URL's query on load and whenever it changes. Isolated behind
 * its own Suspense boundary because useSearchParams opts its nearest boundary
 * out of prerendering: read higher up, it would drop the whole list from the
 * server HTML and rebuild it on hydration. */
export function SearchParamsSync({ onChange }: { onChange: OnChange }) {
  return (
    <Suspense fallback={null}>
      <Sync onChange={onChange} />
    </Suspense>
  );
}
