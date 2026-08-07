import * as Notification from "expo-notifications";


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

    if(activeRepeatingReminderId){
        await cancelNotification(activeRepeatingReminderId);
        activeRepeatingReminderId = null;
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
    activeRepeatingReminderId = identifier;
    console.log(
        `[Scheduler] Repeating reminder scheduled every ${intervalSeconds}s: ${identifier}`
    );
    return identifier;
}

export async function cancelRepeatingReminder() : Promise<void> {
    if(activeRepeatingReminderId){
        await Notification.cancelScheduledNotificationAsync(activeRepeatingReminderId);
        activeRepeatingReminderId = null;
    }
    
    // console.log(`[Scheduler] Cancelled: ${identifier}`); 
}




export function isRepeatingReminderActive():boolean{
    return activeRepeatingReminderId != null;
}