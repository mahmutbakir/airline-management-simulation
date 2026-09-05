export const INSTRUCTOR_EMAIL = "mahmut.bakir@samsun.edu.tr";
export function isInstructor(email?: string | null) {
  return (email ?? "").trim().toLowerCase() === INSTRUCTOR_EMAIL;
}