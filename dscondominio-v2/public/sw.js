self.addEventListener("push", function (event) {
  if (!event.data) return

  try {
    const data = event.data.json()
    const title = data.title || "DSCondomínio"
    const options = {
      body: data.body || "",
      icon: "/favicon.png",
      data: {
        url: data.url || "/",
      },
    }

    event.waitUntil(self.registration.showNotification(title, options))
  } catch (e) {
    console.error("Push notification error:", e)
  }
})

self.addEventListener("notificationclick", function (event) {
  event.notification.close()

  const url = event.notification.data?.url || "/"

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (clientList) {
      for (const client of clientList) {
        if (client.url.includes(url) && "focus" in client) {
          return client.focus()
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(url)
      }
    })
  )
})
