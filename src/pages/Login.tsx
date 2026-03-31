import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from '@mantine/form';
import {
    TextInput,
    PasswordInput,
    Button,
    Paper,
    Title,
    Container,
    Alert,
} from '@mantine/core';
import { IconUser, IconLock, IconAlertCircle } from '@tabler/icons-react';
import { login } from '../api/auth';

export default function LoginPage() {
    const navigate = useNavigate();
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const form = useForm({
        initialValues: {
            username: '',
            password: '',
        },
        validate: (values) => {
            const errors: Record<string, string> = {};
            if (!values.username) errors.username = 'Имя пользователя обязательно';
            if (!values.password) errors.password = 'Пароль обязателен';
            return errors;
        },
    });

    const handleSubmit = async (values: { username: string; password: string }) => {
        setError(null);
        setLoading(true);
        try {
            const response = await login(values.username, values.password);
            localStorage.setItem('token', response.token);
            navigate('/');
        } catch (err: any) {
            setError(err.message || 'Ошибка входа');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container size={420} my={40}>
            <Title ta="center" order={2}>
                Вход в панель управления
            </Title>
            <Paper withBorder shadow="md" p={30} mt={30} radius="md">
                <form onSubmit={form.onSubmit(handleSubmit)}>
                    <TextInput
                        label="Имя пользователя"
                        placeholder="admin"
                        leftSection={<IconUser size={16} />}
                        {...form.getInputProps('username')}
                    />
                    <PasswordInput
                        label="Пароль"
                        placeholder="Ваш пароль"
                        leftSection={<IconLock size={16} />}
                        mt="md"
                        {...form.getInputProps('password')}
                    />
                    {error && (
                        <Alert
                            icon={<IconAlertCircle size={16} />}
                            color="red"
                            mt="md"
                            variant="light"
                        >
                            {error}
                        </Alert>
                    )}
                    <Button fullWidth mt="xl" type="submit" loading={loading}>
                        Войти
                    </Button>
                </form>
            </Paper>
        </Container>
    );
}