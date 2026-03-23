import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import Home from "../screens/HomeScreens";
import RegisterUser from "../screens/RegisterUser";
import Login from "../screens/Login";
import Dashboard from "../screens/Dashboard";

export type RootStackParamList = {
  Home: undefined;
  RegisterUser: undefined;
  Login: undefined;
  Dashboard: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function RootStack() {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Home" component={Home} />
      <Stack.Screen name="Login" component={Login} />
      <Stack.Screen name="RegisterUser" component={RegisterUser} />
      <Stack.Screen name="Dashboard" component={Dashboard} />
    </Stack.Navigator>
  );
}
