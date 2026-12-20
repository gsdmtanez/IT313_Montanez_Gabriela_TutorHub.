import { sessions } from "@/data/sessions";
import { TutorSession } from "@/types/tutoring";

export const getSessions = async (): Promise<TutorSession[]> => {
    return sessions;
};

export const getSessionsById = async (
    id: number,
): Promise<TutorSession | undefined> => {
    const allSessions = await getSessions();

    return allSessions.find((session) => session.id === id);
};