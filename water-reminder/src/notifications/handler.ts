import * as Notification from "expo-notifications";
import { Platform } from "react-native";

export function configureNotificationHandler():void{
    Notification.setNotificationHandler({
        handleNotification : async () =>({
            // shouldShowAlert : true,
            shouldPlaySound : true,
            shouldSetBadge : true,
            shouldShowBanner : true,
            shouldShowList : true
        })
    })
}

export async function configureAndriodChannel():Promise<void> {
    if(Platform.OS !== 'android') return;

    await Notification.setNotificationChannelAsync('water-reminder',{
        name : 'Water Reminder',
        description : 'Prriodic reminders to drink water',

        importance : Notification.AndroidImportance.HIGH,

        vibrationPattern : [0,250,250,250],
        lightColor : "#2196F3",
        lockscreenVisibility : Notification.AndroidNotificationVisibility.PUBLIC,

        sound : 'default'
    })
}