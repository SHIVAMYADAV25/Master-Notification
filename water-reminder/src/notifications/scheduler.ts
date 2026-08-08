import * as Notification from "expo-notifications";
import { clearActiveReminder, getActiveReminder, saveActiveReminder, StoredReminder } from "../storage/reminderStore";


export async function scheduleOneTimeReminder(seconds:number):Promise<string> {
    const identifier = await Notification.scheduleNotificationAsync({
        content : {
            title : 'Time To Hydrate!',
            body : "Take a moment and drink a glass of water",

            data : {type : "water-reminder"},

            sound : "default",

            ...(Notification.AndroidNotificationPriority && {
                priority : Notification.AndroidNotificationPriority.HIGH,
            }),
        },
        trigger : {
            type : Notification.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds,
            repeats : false
        },
    });

    console.log(`[Scheduler] Scheduled one-time reminder: ${identifier}`);
    return identifier;
}

export async function cancelNotification(identifier : string) : Promise<void> {
    await Notification.cancelScheduledNotificationAsync(identifier);
    console.log(`[Scheduler] Cancelled: ${identifier}`); 
}



export async function listScheduledNotifications():Promise<Notification.NotificationRequest[]> {
    const scheduled = await Notification.getAllScheduledNotificationsAsync();
    
    console.log(`[Scheduler] ${scheduled.length} notification(s) scheduled:`);

    scheduled.forEach((n)=> console.log(`  - ${n.identifier}: "${n.content.title}"`, n.trigger))

    return scheduled;
}

export async function cancelAllNotifications():Promise<void> {
    await Notification.cancelAllScheduledNotificationsAsync();
    console.log('[Scheduler] Cancelled all scheduled notifications');
}


let activeRepeatingReminderId: string | null = null;

const MIN_REPEAT_INTERVAL_SECONDS = 60;

export async function scheduleRepeatingReminder(intervalSeconds:number):Promise<string> {

    if(intervalSeconds < MIN_REPEAT_INTERVAL_SECONDS){
        throw new Error(
            `Repeat interval must be at least ${MIN_REPEAT_INTERVAL_SECONDS}s ` +
            `(iOS platform minimum). Got ${intervalSeconds}s.`
        );
    }

    // if(activeRepeatingReminderId){
    //     await cancelNotification(activeRepeatingReminderId);
    //     activeRepeatingReminderId = null;
    // }

    const existing = await getActiveReminder();
    if(existing){
        await Notification.cancelScheduledNotificationAsync(existing.notificationId);
    }


    const identifier = await Notification.scheduleNotificationAsync({
        content : {
            title : 'Time To Hydrate!',
            body : "Take a moment and drink a glass of water",

            data : {type : "water-reminder"},

            sound : "default",
        },
        trigger : {
            type : Notification.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds : intervalSeconds,
            repeats : true
        },
    });
    // activeRepeatingReminderId = identifier;
    await saveActiveReminder({intervalSeconds,notificationId : identifier})
    console.log(
        `[Scheduler] Repeating reminder scheduled every ${intervalSeconds}s: ${identifier}`
    );
    return identifier;
}

type StoredReminderResult = {intervalSeconds : number;notificationId : string} | null

export async function reconcileActiveReminder():Promise<StoredReminderResult> {
    const saved = await getActiveReminder();
    if (!saved) return null;

    const scheduled = await Notification.getAllScheduledNotificationsAsync();
    const StillExists = scheduled.some(
        (n) => n.identifier === saved.notificationId
    );

    if(!StillExists){
        // Our record says "active," but the OS disagrees — trust the OS,
        // clean up the stale record.
        console.warn(
        '[Scheduler] Saved reminder not found in OS schedule — clearing stale state.'
        );
        await clearActiveReminder();
        return null;
    }

    return saved;
}



export async function cancelRepeatingReminder() : Promise<void> {
    const existing = await getActiveReminder();
    if(existing){
        await Notification.cancelScheduledNotificationAsync(existing.notificationId);
        // activeRepeatingReminderId = null;
    }
    
    // console.log(`[Scheduler] Cancelled: ${identifier}`); 
}




// export function isRepeatingReminderActive():boolean{
//     return activeRepeatingReminderId != null;
// }

export async function listScheduledNotification():Promise<Notification.NotificationRequest[]> {
    const scheduled = await Notification.getAllScheduledNotificationsAsync();
    console.log(`[Scheduler] ${scheduled.length} notification(s) scheduled:`);

    scheduled.forEach((n)=>
    console.log(`  - ${n.identifier}: "${n.content.title}"`, n.trigger)
)
    return scheduled
}