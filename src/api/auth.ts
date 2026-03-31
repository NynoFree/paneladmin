export const login = async (username: string, password: string) => {
      await new Promise(resolve => setTimeout(resolve, 800));

    if (username === 'admin' && password === 'admin') {
        return { token: 'fake-jwt-token' };
    } else {
        throw new Error('Неверное имя пользователя или пароль');
    }
};