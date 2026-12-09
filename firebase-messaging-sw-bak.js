const domain = self.location.origin;
const OPEN_WINDOW_DELAY = 7000;

self.addEventListener('push', function(event) {
console.log('file: firebase-messaging-sw.js Received a push message', event);
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true,
    });
	console.log('file: firebase-messaging-sw.js Received a push windows', windows);


    const isForeground = windows.some(
      window => window.visibilityState === 'visible' || window.focused,
    );


	console.log('file: firebase-messaging-sw.js Received a push isForeground', isForeground);
	if (!isForeground) return;

	const payload = event.data.json();
	const referenceType = payload.notification?.referenceType ?? payload.data?.referenceType;
	const isNotificationUpdate = referenceType === "NOTIFICATION_UPDATE";
    let title = payload.notification?.title ?? payload.data?.title;
    let body = payload.notification?.body ?? payload.data?.body;
    
	if (!isNotificationUpdate) {
		title = title ?? "App received an update.";
		body = body ?? "An invisible Update.";
	}

	console.log('file: firebase-messaging-sw.js Received a push payload', payload);

	console.log('file: firebase-messaging-sw.js Received a push ln29 isForeground', isForeground);

	const notificationOptions = {
		body: body,
		icon: `${domain}/config/custom/assets/notification_logo.webp`,
		data: isNotificationUpdate ? payload.data : { title, body, invisibleUpdate: !isNotificationUpdate }
	};

    await self.registration.showNotification(title, notificationOptions);
	})());
});

self.addEventListener("notificationclick", event => {

	console.log('file: firebase-messaging-sw.js ln45 Received a push event', event);

	event.notification.close();
	const notificationData = event.notification.data;

	event.waitUntil(
		self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(clientList => {
			// Find an existing client or open a new one
			for (const client of clientList) {
	console.log('file: firebase-messaging-sw.js Received ln61 a push client', client);

				if (client.url.includes(domain) && "focus" in client) {
					// If the app is already open, focus it and send data
					client.focus();
	console.log('file: firebase-messaging-sw.js Received ln61 a push event', !event?.notification?.data?.invisibleUpdate);

					!event?.notification?.data?.invisibleUpdate && client.postMessage({
						type: "FCM_NOTIFICATION_CLICKED",
						data: notificationData
					});
					return;
				}
			}

	console.log('file: firebase-messaging-sw.js ln71 Received a push event', !event?.notification?.data?.invisibleUpdate);

			// If no client is open, open a new one and then send data
			if (self.clients.openWindow) {
				self.clients.openWindow(domain).then(client => {
	console.log('file: firebase-messaging-sw.js ln78 Received a push event', !event?.notification?.data?.invisibleUpdate," OPEN_WINDOW_DELAY: ",OPEN_WINDOW_DELAY);

					!event?.notification?.data?.invisibleUpdate && setTimeout(() => {
						client.postMessage({
							type: "FCM_NOTIFICATION_CLICKED",
							data: notificationData
						});
					}, OPEN_WINDOW_DELAY);
				});
			}
		})
	);
});

// Scripts for firebase and firebase messaging
importScripts("/firebase-sw-config.js");
importScripts("https://www.gstatic.com/firebasejs/9.9.4/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/9.9.4/firebase-messaging-compat.js");

firebase.initializeApp(self.firebaseSWConfig?.firebaseWebconfig);

// Retrieve firebase messaging
const messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
	console.log("FIREBASE: Received background message ", payload);
	const { title, body, referenceType } = payload?.data || {};
	console.log("FIREBASE: Received background referenceType: ", referenceType);
	if(referenceType && (referenceType === "ENTITLEMENT")) {
		self.clients
				.matchAll({ includeUncontrolled: true, type: "window" })
				.then(clients => {
					clients.forEach(client => {
						client.postMessage({
							type: "FCM_NOTIFICATION_RECEIVED",
							notification: payload.data,
							data: payload.data
						});
					});
				})
				.catch(error => console.error("FIREBASE: Error sending message to client", error));
	} else {
		const notificationOptions = {
			body: body,
			icon: `${domain}/config/custom/assets/notification_logo.webp`,
			data: payload.data
		};

		return self.registration
			.showNotification(title, notificationOptions)
			.then(() => {
				self.clients
					.matchAll({ includeUncontrolled: true, type: "window" })
					.then(clients => {
						clients.forEach(client => {
							client.postMessage({
								type: "FCM_NOTIFICATION_RECEIVED",
								notification: payload.data,
								data: payload.data
							});
						});
					})
					.catch(error => console.error("FIREBASE: Error sending message to client", error));
			})
			.catch(error => {
				console.error("FIREBASE: Error showing notification", error);
			});
	}
	
});



// UIC:- Sign in to nagra_opcon
// Username:  admin@nagra.com
// New Pwd: _imW7Pn:*R}g*5DD