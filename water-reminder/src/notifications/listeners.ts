import * as Notifications from "expo-notifications";
import type { EventSubscription } from "expo-notifications";


export function addReceviedListener(
    callback : (notification : Notifications.Notification) => void
): EventSubscription{
    return Notifications.addNotificationReceivedListener(callback);
}


export function addResponseListener(
    callback : (response : Notifications.NotificationResponse) => void
):EventSubscription{
    return Notifications.addNotificationResponseReceivedListener(callback);
}

export async function getInitialNotificationResponse(): Promise<Notifications.NotificationResponse | null>{
    return Notifications.getLastNotificationResponse();
}

