import * as Notification from "expo-notifications";
import { Platform } from "react-native";


//When a notification arrives while my app is open, this is how I want it to behave
export function configureNotificationHandler():void{
    Notification.setNotificationHandler({
        // When a notification arrives Expo executes this function
        handleNotification : async () =>({
            // shouldShowAlert : true,
            shouldPlaySound : true,
            shouldSetBadge : true,
            shouldShowBanner : true,
            // Allows it to appear in the notification list/shade
            shouldShowList : true
        })
    })
}


//Creates a notification channel on Android.
//Think of it as registering a category called "water-reminders" with Android.
export async function configureAndriodChannel():Promise<void> {
    if(Platform.OS !== 'android') return;


    await Notification.setNotificationChannelAsync('water-reminders',{
        name : 'Water Reminders',
        description : 'Periodic reminders to drink water',

        importance : Notification.AndroidImportance.HIGH,

        vibrationPattern : [0,250,250,250],
        lightColor : "#2196F3",
        lockscreenVisibility : Notification.AndroidNotificationVisibility.PUBLIC,

        sound : 'default'
    })
}