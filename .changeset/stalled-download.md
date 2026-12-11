---
'smartcompanion-audioguide-app': patch
---

Apps with offline support no longer stay on the loading page when a download stalls, e.g. because the connection to the server died. A download that receives no data for 10 seconds is requested again, up to two times, before the error page is shown.
