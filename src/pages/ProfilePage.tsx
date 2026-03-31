import { useState } from 'react';
import {
    Container,
    Title,
    Card,
    Text,
    TextInput,
    Button,
    Group,
    Stack,
    Avatar,
    FileInput,
    PasswordInput,
    Table,
    Badge,
    Notification,
    Tabs,
    SimpleGrid,
    Box,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import {
    IconUser,
    IconMail,
    IconLock,
    IconDeviceLaptop,
    IconMapPin,
    IconClock,
    IconCheck,
    IconCamera,
} from '@tabler/icons-react';
import dayjs from 'dayjs';

interface ActivityLog {
    id: string;
    action: string;
    ip: string;
    location: string;
    device: string;
    timestamp: string;
}

const mockAdmin = {
    username: 'admin',
    email: 'admin@example.com',
    avatar: null as string | null,
};

const mockActivities: ActivityLog[] = [
    {
        id: '1',
        action: 'Вход в систему',
        ip: '192.168.1.100',
        location: 'Москва, Россия',
        device: 'Chrome / Windows',
        timestamp: '2026-03-28',
    },
    {
        id: '2',
        action: 'Смена пароля',
        ip: '192.168.1.100',
        location: 'Москва, Россия',
        device: 'Chrome / Windows',
        timestamp: '2026-03-28',
    },
    {
        id: '3',
        action: 'Создание пользователя',
        ip: '10.0.0.5',
        location: 'Санкт-Петербург, Россия',
        device: 'Safari / macOS',
        timestamp: '2026-03-28',
    },
];

const profileFormValidate = (values: { username: string; email: string }) => {
    const errors: Record<string, string> = {};
    if (!values.username || values.username.trim().length < 3) {
        errors.username = 'Имя должно содержать минимум 3 символа';
    }
    if (!values.email) {
        errors.email = 'Email обязателен';
    } else if (!/^\S+@\S+\.\S+$/.test(values.email)) {
        errors.email = 'Некорректный email';
    }
    return errors;
};

const passwordFormValidate = (values: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}) => {
    const errors: Record<string, string> = {};
    if (!values.currentPassword) errors.currentPassword = 'Введите текущий пароль';
    if (!values.newPassword) errors.newPassword = 'Введите новый пароль';
    else if (values.newPassword.length < 6) errors.newPassword = 'Новый пароль должен содержать минимум 6 символов';
    if (!values.confirmPassword) errors.confirmPassword = 'Подтвердите пароль';
    else if (values.newPassword !== values.confirmPassword) errors.confirmPassword = 'Пароли не совпадают';
    return errors;
};

export default function ProfilePage() {
    const [loading, setLoading] = useState(false);
    const [saved, setSaved] = useState(false);
    const [avatar, setAvatar] = useState<string | null>(mockAdmin.avatar);

    const profileForm = useForm({
        initialValues: {
            username: mockAdmin.username,
            email: mockAdmin.email,
        },
        validate: profileFormValidate,
    });

    const passwordForm = useForm({
        initialValues: {
            currentPassword: '',
            newPassword: '',
            confirmPassword: '',
        },
        validate: passwordFormValidate,
    });

    const handleSaveProfile = async (values: typeof profileForm.values) => {
        setLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 500));
            console.log('Профиль сохранён:', values);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (error) {
            console.error('Ошибка сохранения профиля', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async (values: typeof passwordForm.values) => {
        setLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 500));
            console.log('Пароль изменён:', values);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
            passwordForm.reset();
        } catch (error) {
            console.error('Ошибка смены пароля', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAvatarChange = (file: File | null) => {
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setAvatar(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <Container fluid p="md">
            <Title order={2} mb="lg">Мой профиль</Title>

            {saved && (
                <Notification
                    title="Успешно"
                    color="green"
                    icon={<IconCheck size={16} />}
                    onClose={() => setSaved(false)}
                    mb="md"
                >
                    Изменения сохранены
                </Notification>
            )}

            <Tabs defaultValue="profile">
                <Tabs.List>
                    <Tabs.Tab value="profile" leftSection={<IconUser size={16} />}>Профиль</Tabs.Tab>
                    <Tabs.Tab value="security" leftSection={<IconLock size={16} />}>Безопасность</Tabs.Tab>
                    <Tabs.Tab value="activity" leftSection={<IconClock size={16} />}>Активность</Tabs.Tab>
                </Tabs.List>


                <Tabs.Panel value="profile" pt="md">
                    <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
                        <Card withBorder shadow="sm" p="lg">
                            <Title order={4} mb="md">Личная информация</Title>
                            <form onSubmit={profileForm.onSubmit(handleSaveProfile)}>
                                <Stack>
                                    <Group justify="center" mb="md">
                                        <Avatar src={avatar} size={100} radius="xl" />
                                    </Group>
                                    <FileInput
                                        label="Аватар"
                                        placeholder="Выберите файл"
                                        accept="image/png,image/jpeg"
                                        onChange={handleAvatarChange}
                                        leftSection={<IconCamera size={16} />}
                                    />
                                    <TextInput
                                        label="Имя пользователя"
                                        placeholder="username"
                                        required
                                        {...profileForm.getInputProps('username')}
                                    />
                                    <TextInput
                                        label="Email"
                                        placeholder="email@example.com"
                                        required
                                        {...profileForm.getInputProps('email')}
                                    />
                                    <Button type="submit" loading={loading}>Сохранить</Button>
                                </Stack>
                            </form>
                        </Card>
                    </SimpleGrid>
                </Tabs.Panel>


                <Tabs.Panel value="security" pt="md">
                    <Card withBorder shadow="sm" p="lg" maw={500}>
                        <Title order={4} mb="md">Смена пароля</Title>
                        <form onSubmit={passwordForm.onSubmit(handleChangePassword)}>
                            <Stack>
                                <PasswordInput
                                    label="Текущий пароль"
                                    placeholder="Введите текущий пароль"
                                    {...passwordForm.getInputProps('currentPassword')}
                                />
                                <PasswordInput
                                    label="Новый пароль"
                                    placeholder="Минимум 6 символов"
                                    {...passwordForm.getInputProps('newPassword')}
                                />
                                <PasswordInput
                                    label="Подтверждение пароля"
                                    placeholder="Повторите новый пароль"
                                    {...passwordForm.getInputProps('confirmPassword')}
                                />
                                <Button type="submit" loading={loading}>Изменить пароль</Button>
                            </Stack>
                        </form>
                    </Card>
                </Tabs.Panel>

                {/* Вкладка "Активность" */}
                <Tabs.Panel value="activity" pt="md">
                    <Card withBorder shadow="sm" p="lg">
                        <Title order={4} mb="md">История активности</Title>
                        <Box style={{ overflowX: 'auto' }}>
                            <Table striped highlightOnHover>
                                <thead>
                                <tr>
                                    <th style={{ textAlign: 'center' }}>Действие</th>
                                    <th style={{ textAlign: 'center' }}>IP адрес</th>
                                    <th style={{ textAlign: 'center' }}>Местоположение</th>
                                    <th style={{ textAlign: 'center' }}>Устройство</th>
                                    <th style={{ textAlign: 'center' }}>Дата и время</th>
                                </tr>
                                </thead>
                                <tbody>
                                {mockActivities.map((activity) => (
                                    <tr key={activity.id}>
                                        <td style={{ textAlign: 'center' }}>{activity.action}</td>
                                        <td style={{ textAlign: 'center' }}>{activity.ip}</td>
                                        <td style={{ textAlign: 'center' }}>{activity.location}</td>
                                        <td style={{ textAlign: 'center' }}>{activity.device}</td>
                                        <td style={{ textAlign: 'center' }}>
                                            {dayjs(activity.timestamp).format('DD.MM.YYYY HH:mm')}
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </Table>
                        </Box>
                    </Card>
                </Tabs.Panel>
            </Tabs>
        </Container>
    );
}