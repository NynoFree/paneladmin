import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
    AppShell,
    Burger,
    Group,
    Text,
    Menu,
    Avatar,
    ActionIcon,
    Box,
    useMantineColorScheme,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
    IconDashboard,
    IconUsers,
    IconSettings,
    IconLogout,
    IconSun,
    IconMoonStars,
    IconUser,
    IconCreditCard,
} from '@tabler/icons-react';

export default function MainLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const [opened, { toggle }] = useDisclosure();
    const { colorScheme, toggleColorScheme } = useMantineColorScheme();
    const isDark = colorScheme === 'dark';

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const menuItems = [
        { path: '/', label: 'Дашборд', icon: IconDashboard },
        { path: '/users', label: 'Пользователи', icon: IconUsers },
        { path: '/payments', label: 'Платежи', icon: IconCreditCard },
        { path: '/settings', label: 'Настройки', icon: IconSettings },
    ];

    return (
        <AppShell
            header={{ height: 60 }}
            navbar={{
                width: 260,
                breakpoint: 'sm',
                collapsed: { mobile: !opened },
            }}
            padding="md"
        >
            <AppShell.Header>
                <Group h="100%" px="md" justify="space-between">
                    <Group>
                        <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
                        <Text fw={700} size="lg" c={isDark ? 'white' : 'dark'}>VPN Панель управления</Text>
                    </Group>
                    <Group>
                        <ActionIcon
                            variant="subtle"
                            onClick={toggleColorScheme}
                            size="lg"
                            color={isDark ? 'yellow' : 'blue'}
                        >
                            {colorScheme === 'light' ? <IconMoonStars size={18} /> : <IconSun size={18} />}
                        </ActionIcon>
                        <Menu shadow="md" width={200}>
                            <Menu.Target>
                                <ActionIcon variant="transparent">
                                    <Avatar radius="xl" size={36} color="blue">
                                        A
                                    </Avatar>
                                </ActionIcon>
                            </Menu.Target>
                            <Menu.Dropdown>
                                <Menu.Item
                                    leftSection={<IconUser size={14} />}
                                    onClick={() => navigate('/profile')}
                                >
                                    Профиль
                                </Menu.Item>
                                <Menu.Item
                                    leftSection={<IconSettings size={14} />}
                                    onClick={() => navigate('/settings')}
                                >
                                    Настройки
                                </Menu.Item>
                                <Menu.Divider />
                                <Menu.Item
                                    leftSection={<IconLogout size={14} />}
                                    onClick={handleLogout}
                                >
                                    Выйти
                                </Menu.Item>
                            </Menu.Dropdown>
                        </Menu>
                    </Group>
                </Group>
            </AppShell.Header>

            <AppShell.Navbar p="md">
                {menuItems.map((item) => (
                    <Box
                        key={item.path}
                        style={{
                            cursor: 'pointer',
                            padding: '8px 12px',
                            borderRadius: 'var(--mantine-radius-sm)',
                            backgroundColor: location.pathname === item.path
                                ? (isDark ? 'var(--mantine-color-blue-9)' : 'var(--mantine-color-blue-light)')
                                : 'transparent',
                            color: location.pathname === item.path
                                ? (isDark ? 'var(--mantine-color-blue-1)' : 'var(--mantine-color-blue-filled)')
                                : (isDark ? 'var(--mantine-color-dark-0)' : 'var(--mantine-color-dark-8)'),
                        }}
                        onClick={() => navigate(item.path)}
                    >
                        <Group>
                            <item.icon size={20} />
                            <Text size="sm" fw={500}>
                                {item.label}
                            </Text>
                        </Group>
                    </Box>
                ))}
                <Box
                    style={{
                        cursor: 'pointer',
                        padding: '8px 12px',
                        marginTop: 'auto',
                        color: isDark ? 'var(--mantine-color-dark-0)' : 'var(--mantine-color-dark-8)',
                    }}
                    onClick={handleLogout}
                >
                    <Group>
                        <IconLogout size={20} />
                        <Text size="sm">Выход</Text>
                    </Group>
                </Box>
            </AppShell.Navbar>

            <AppShell.Main>
                <Outlet />
            </AppShell.Main>
        </AppShell>
    );
}