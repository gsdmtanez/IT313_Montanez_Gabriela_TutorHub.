import { NavigatorScreenParams } from "@react-navigation/native";

export type AppTabParamList = {
    Sessions: undefined;
    MyBookings: undefined;
    Profile: undefined;
};

export type RootStackParamList = {
    AppTabs: NavigatorScreenParams<AppTabParamList> | undefined;

    SessionDetails: {
        sessionId: number;
    };

    BookSession: {
        sessionId: number;
    };
};