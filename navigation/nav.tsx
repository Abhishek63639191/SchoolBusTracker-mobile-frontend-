import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import HomeScreen from 'app/home'
import LoginScreen from 'app/login'
import TrackingScreen from 'app/tracking'

import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { NavigationContainer } from '@react-navigation/native'



const Stack = createNativeStackNavigator();
const nav = () => {
    return (
        <NavigationContainer>
            <StackNav />
        </NavigationContainer>
    )
}
const StackNav = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName='Home'>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="MapScreen" component={TrackingScreen} />
        </Stack.Navigator>
    )
}

export default nav

const styles = StyleSheet.create({})