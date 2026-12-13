export const dashboardPath = (role) => (role === 'teacher' ? '/teacher' : role === 'parent' ? '/parent' : '/dashboard');
