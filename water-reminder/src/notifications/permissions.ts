import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";

export type PermissionResult = {
    granted : boolean;
    canAskAgain : boolean;
    status : Notifications.PermissionStatus;
}

// OS sai notification permission check karta tha hai
export async function checkNotificationPermission():Promise<PermissionResult> {
    const {status,canAskAgain} = await Notifications.getPermissionsAsync();

    return {
        granted : status === Notifications.PermissionStatus.GRANTED,
        canAskAgain,
        status,
    }
}

export async function requestNotificationPermission():Promise<PermissionResult> {
    
    //gives warning in simulator
    if(!Device.isDevice){
        console.warn('[Notifications] Running on a simulator/emulator — local notifications may be unreliable.');
    }

    const current = await checkNotificationPermission();

    // check normally
    if(current.granted){
        return current
    }

    //check if we already shown the pop and use has denied it again
    if(!current.canAskAgain){
        return current;
    }

    // asking for permission
    const {status , canAskAgain} = await Notifications.requestPermissionsAsync({
        ios : {
            allowAlert: true,
            allowBadge : true,
            allowSound : true,
        }
    })

    return {
        granted : status === Notifications.PermissionStatus.GRANTED,
        canAskAgain,
        status
    }
}