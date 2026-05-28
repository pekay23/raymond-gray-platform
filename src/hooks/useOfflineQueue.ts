import { useState, useEffect } from "react";
import { useNetworkStatus } from "./useNetworkStatus";

export function useOfflineQueue() {
  const isOnline = useNetworkStatus();
  const [queueCount, setQueueCount] = useState(0);

  useEffect(() => {
    // We only care about this on the client
    if (typeof window === "undefined" || !("indexedDB" in window)) return;

    const checkQueue = () => {
      // Serwist (Workbox under the hood) uses "workbox-background-sync" DB
      // and "requests" as the object store.
      const request = indexedDB.open("workbox-background-sync");

      request.onsuccess = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // If the object store doesn't exist, there are no queued requests
        if (!db.objectStoreNames.contains("requests")) {
          setQueueCount(0);
          db.close();
          return;
        }

        try {
          const transaction = db.transaction("requests", "readonly");
          const store = transaction.objectStore("requests");
          const countRequest = store.count();

          countRequest.onsuccess = () => {
            setQueueCount(countRequest.result);
          };

          transaction.oncomplete = () => {
            db.close();
          };
        } catch (error) {
          console.error("Error reading background sync queue:", error);
          db.close();
        }
      };

      request.onerror = (error) => {
        console.error("Error opening workbox-background-sync IndexedDB:", error);
      };
    };

    // Initial check
    checkQueue();

    // If we're offline, mutations will queue up. Check periodically.
    // Also, if we just came online, we want to watch it count down as sync happens.
    const intervalId = setInterval(checkQueue, 2000);

    return () => clearInterval(intervalId);
  }, [isOnline]);

  return { queueCount, isOnline };
}
