import { useState } from 'react';
import {
    Container,
    Title,
    Card,
    Text,
    TextInput,
    Button,
    Group,
    Switch,
    Stack,
    PasswordInput,
    Alert,
    Tabs,
    Notification,
    SegmentedControl,
    useMantineColorScheme,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import {
    IconSettings,
    IconRobot,
    IconBell,
    IconKey,
    IconCheck,
    IconPalette,
} from '@tabler/icons-react';

export default function SettingsPage() {
    const [loading, setLoading] = useState(false);
    const [saved, setSaved] = useState(false);
    const { colorScheme, toggleColorScheme } = useMantineColorScheme();

    const passwordForm = useForm({
        initialValues: {
            currentPassword: '',
            newPassword: '',
            confirmPassword: '',
        },
        validate: (values) => {
            const errors: Record<string, string> = {};
            if (!values.currentPassword) errors.currentPassword = 'Введите текущий пароль';
            if (!values.newPassword) errors.newPassword = 'Введите новый пароль';
            else if (values.newPassword.length < 6) errors.newPassword = 'Новый пароль должен содержать минимум 6 символов';
            if (!values.confirmPassword) errors.confirmPassword = 'Подтвердите пароль';
            else if (values.newPassword !== values.confirmPassword) errors.confirmPassword = 'Пароли не совпадают';
            return errors;
        },
    });

    const telegramForm = useForm({
        initialValues: {
            token: '1234567890:ABCdefGHIjklMNOpqrsTUVwxyz',
            chatId: '123456789',
        },
        validate: (values) => {
            const errors: Record<string, string> = {};
                      return errors;
        },
    });

    const [notifications, setNotifications] = useState({
        onUserExpire: true,
        onTrafficLimit: true,
        onUserConnect: false,
    });

    const handlePasswordChange = async (values: typeof passwordForm.values) => {
        setLoading(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 500));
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

    const handleTelegramSave = async (values: typeof telegramForm.values) => {
        setLoading(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 500));
            console.log('Настройки Telegram сохранены:', values);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (error) {
            console.error('Ошибка сохранения Telegram', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveNotifications = () => {
        setLoading(true);
        setTimeout(() => {
            console.log('Уведомления сохранены:', notifications);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
            setLoading(false);
        }, 500);
    };

    return (
        <Container fluid p="md">
            <Title order={2} mb="lg">Настройки</Title>

            {saved && (
                <Notification
                    title="Успешно"
                    color="green"
                    icon={<IconCheck size={16} />}
                    onClose={() => setSaved(false)}
                    mb="md"
                >
                    Настройки сохранены
                </Notification>
            )}

            <Tabs defaultValue="general">
                <Tabs.List>
                    <Tabs.Tab value="general" leftSection={<IconSettings size={16} />}>Общие</Tabs.Tab>
                    <Tabs.Tab value="telegram" leftSection={<IconRobot size={16} />}>Telegram бот</Tabs.Tab>
                    <Tabs.Tab value="notifications" leftSection={<IconBell size={16} />}>Уведомления</Tabs.Tab>
                    <Tabs.Tab value="appearance" leftSection={<IconPalette size={16} />}>Внешний вид</Tabs.Tab>
                </Tabs.List>

                <Tabs.Panel value="general" pt="md">
                    <Card withBorder shadow="sm" p="lg" maw={500}>
                        <Group mb="md">
                            <IconKey size={20} />
                            <Title order={4}>Смена пароля администратора</Title>
                        </Group>
                        <form onSubmit={passwordForm.onSubmit(handlePasswordChange)}>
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

                <Tabs.Panel value="telegram" pt="md">
                    <Card withBorder shadow="sm" p="lg" maw={600}>
                        <Group mb="md">
                            <IconRobot size={20} />
                            <Title order={4}>Настройка Telegram-бота</Title>
                        </Group>
                        <form onSubmit={telegramForm.onSubmit(handleTelegramSave)}>
                            <Stack>
                                <TextInput
                                    label="Токен бота"
                                    placeholder="1234567890:ABCdefGHIjklMNOpqrsTUVwxyz"
                                    {...telegramForm.getInputProps('token')}
                                />
                                <TextInput
                                    label="ID чата"
                                    placeholder="123456789"
                                    {...telegramForm.getInputProps('chatId')}
                                />
                                <Button type="submit" loading={loading}>Сохранить</Button>
                            </Stack>
                        </form>
                        <Alert mt="md" color="blue" variant="light">
                            Инструкция: создайте бота у <b>@BotFather</b>, получите токен и добавьте его в группу или укажите свой ID.
                        </Alert>
                    </Card>
                </Tabs.Panel>

                <Tabs.Panel value="notifications" pt="md">
                    <Card withBorder shadow="sm" p="lg" maw={600}>
                        <Group mb="md">
                            <IconBell size={20} />
                            <Title order={4}>Настройки уведомлений</Title>
                        </Group>
                        <Stack>
                            <Switch
                                label="При истечении срока подписки"
                                checked={notifications.onUserExpire}
                                onChange={(e) => setNotifications({ ...notifications, onUserExpire: e.currentTarget.checked })}
                            />
                            <Switch
                                label="При превышении лимита трафика"
                                checked={notifications.onTrafficLimit}
                                onChange={(e) => setNotifications({ ...notifications, onTrafficLimit: e.currentTarget.checked })}
                            />
                            <Switch
                                label="При подключении нового пользователя"
                                checked={notifications.onUserConnect}
                                onChange={(e) => setNotifications({ ...notifications, onUserConnect: e.currentTarget.checked })}
                            />
                            <Button onClick={handleSaveNotifications} loading={loading}>
                                Сохранить
                            </Button>
                        </Stack>
                    </Card>
                </Tabs.Panel>

                <Tabs.Panel value="appearance" pt="md">
                    <Card withBorder shadow="sm" p="lg" maw={600}>
                        <Group mb="md">
                            <IconPalette size={20} />
                            <Title order={4}>Тема оформления</Title>
                        </Group>
                        <Group>
                            <SegmentedControl
                                value={colorScheme}
                                onChange={(value) => {
                                    if ((value === 'light' && colorScheme !== 'light') ||
                                        (value === 'dark' && colorScheme !== 'dark')) {
                                        toggleColorScheme();
                                    }
                                }}
                                data={[
                                    { label: 'Светлая', value: 'light' },
                                    { label: 'Тёмная', value: 'dark' },
                                ]}
                            />
                        </Group>
                        <Text size="xs" c="dimmed" mt="md">
                            Выбранная тема сохраняется автоматически.
                        </Text>
                    </Card>
                </Tabs.Panel>
            </Tabs>
        </Container>
    );
}