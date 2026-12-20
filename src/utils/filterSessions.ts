import { TutorSession, Category } from "../types/tutoring";

export type CategoryFilter = Category | 'All';

export function filterSessions(
    sessions: TutorSession[],
    query: string,
    category: CategoryFilter,
): TutorSession[] {
    const normalizedQuery = query.trim().toLowerCase();

    return sessions.filter((session) => {
        const matchesSearch =
            normalizedQuery === '' ||
            session.subject.toLowerCase().includes(normalizedQuery) ||
            session.tutor.toLowerCase().includes(normalizedQuery);

        const matchesCategory =
            category === 'All' ||
            session.category === category;

        return matchesSearch && matchesCategory;
    });
}
