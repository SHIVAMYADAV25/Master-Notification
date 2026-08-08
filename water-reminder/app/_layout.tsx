import React, { useEffect, useRef } from 'react'
import {Stack, useRouter} from "expo-router";
import { configureAndriodChannel, configureNotificationHandler } from '../src/notifications/handler';
import * as Notifications from "expo-notifications"
import { addReceviedListener, addResponseListener, getInitialNotificationResponse } from '../src/notifications/listeners';
import { reconcileActiveReminder } from '../src/notifications/scheduler';


const RootLayout = () => {
  const router = useRouter();

  const recievedSubscription = useRef<Notifications.EventSubscription | null>(null);
  const responseSubscription = useRef<Notifications.EventSubscription | null>(null); 

    useEffect(() => {
        configureNotificationHandler();
        configureAndriodChannel();
        reconcileActiveReminder();

        // this is a listener Tell me whenever a notification ARRIVES
        recievedSubscription.current = addReceviedListener((notification) => {
          console.log(
            '[Listener] Notification received:',
            notification.request.content.title
          );
          // Example future use: bump an in-app "reminders today" counter.
        })


        responseSubscription.current = addResponseListener((response) => {
          const data = response.notification.request.content.data;
          console.log('[Listener] Notification tapped, data:', data);
          
          if(data?.type === 'water-reminder'){
            router.push("/log-water");
          }
        })

        getInitialNotificationResponse().then((response) => {
          if(response){
            const data = response.notification.request.content.data;
            console.log('[Listener] Cold-started via notification tap:', data);
            if (data?.type === 'water-reminder') {
              router.push('/log-water');
            }
          }
        })

        return () =>{
          recievedSubscription.current?.remove();
          responseSubscription.current?.remove();
        }
    },[])


  return <Stack/>
}

export default RootLayout
