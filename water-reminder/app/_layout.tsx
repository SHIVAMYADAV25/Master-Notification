import React, { useEffect } from 'react'
import {Stack} from "expo-router";
import { configureNotificationHandler } from '../src/notifications/handler';



const RootLayout = () => {

    useEffect(() => {
        configureNotificationHandler();
        configureNotificationHandler();
    },[])


  return <Stack/>
}

export default RootLayout
