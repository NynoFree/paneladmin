import { useState, useEffect } from 'react';
import {
    Grid,
    Card,
    Text,
    Group,
    SimpleGrid,
    Title,
    Table,
    Badge,
    Skeleton,
    Select,
    Button,
    Progress,
    Tooltip,
    ActionIcon,
    Menu,
} from '@mantine/core';
import {
    IconUsers,
    IconUserCheck,
    IconChartPie,
    IconArrowUpRight,
    IconArrowDownRight,
    IconRefresh,
    IconLock,
    IconLockOpen,
    IconDotsVertical,
} from '@tabler/icons-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from 'recharts';

// Мок данные
const mockStats = {
    totalUsers: 124,
    activeUsers: 87,
    todayTraffic: 45.2,
    totalTraffic: 1240.8,
    trafficHistory: [
        { date: 'Пн', value: 32 },
        { date: 'Вт', value: 38 },
        { date: 'Ср', value: 45 },
        { date: 'Чт', value: 42 },
        { date: 'Пт', value: 58 },
        { date: 'Сб', value: 65 },
        { date: 'Вс', value: 52 },
    ],
    protocols: [
        { name: 'VLESS', value: 45, color: '#3b82f6' },
        { name: 'VMess', value: 30, color: '#10b981' },
        { name: 'Trojan', value: 15, color: '#f59e0b' },
        { name: 'Shadowsocks', value: 10, color: '#ef4444' },
    ],
    activeConnections: [
        {
            username: 'alex',
            ip: '192.168.1.1',
            protocol: 'VLESS',
            upload: 125,
            download: 450,
            usedTraffic: 575,   // MB
            dataLimit: 2048,    // MB (2 GB)
            expireAt: '2026-03-31',
            status: 'online',
        },
        {
            username: 'maria',
            ip: '10.0.0.2',
            protocol: 'VMess',
            upload: 80,
            download: 320,
            usedTraffic: 400,
            dataLimit: 5120,    // 5 GB
            expireAt: '2026-03-31',
            status: 'online',
        },
        {
            username: 'kolyan',
            ip: '172.16.0.3',
            protocol: 'Trojan',
            upload: 200,
            download: 780,
            usedTraffic: 980,
            dataLimit: 10240,   // 10 GB
            expireAt: '2026-03-31',
            status: 'offline',
        },
        {
            username: 'olga',
            ip: '192.168.0.4',
            protocol: 'Shadowsocks',
            upload: 45,
            download: 120,
            usedTraffic: 165,
            dataLimit: 2048,
            expireAt: '2026-03-31',
            status: 'online',
        },
    ],
};

export default function DashboardPage() {
    const [loading, setLoading] = useState(true);
    const [stats] = useState(mockStats);
    const [period, setPeriod] = useState('week');

    useEffect(() => {

        const timer = setTimeout(() => setLoading(false), 800);
        return () => clearTimeout(timer);
    }, []);

    const StatCard = ({ title, value, icon, trend, trendValue, color }: any) => (
        <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group justify="space-between">
                <Text size="xs" c="dimmed" fw={500}>
                    {title}
                </Text>
                {icon}
            </Group>
            <Group justify="space-between" align="flex-end" mt="xs">
                <div>
                    <Text fw={700} size="xl">
                        {loading ? <Skeleton height={28} width={80} /> : value}
                    </Text>
                    {trend && (
                        <div style={{ marginTop: '8px' }}>
                            <Text c={trend > 0 ? 'teal' : 'red'} size="sm" fw={500} component="div">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  {trend > 0 ? <IconArrowUpRight size={14} /> : <IconArrowDownRight size={14} />}
                    {Math.abs(trend)}%
                </span>
                            </Text>
                        </div>
                    )}
                </div>
            </Group>
        </Card>
    );

    if (loading) {
        return (
            <div style={{ padding: 20 }}>
                <Grid gutter="md">
                    {[1, 2, 3, 4].map((i) => (
                        <Grid.Col key={i} span={{ base: 12, md: 6, lg: 3 }}>
                            <Skeleton height={120} radius="md" />
                        </Grid.Col>
                    ))}
                    <Grid.Col span={12}>
                        <Skeleton height={300} radius="md" />
                    </Grid.Col>
                    <Grid.Col span={{ base: 12, lg: 6 }}>
                        <Skeleton height={300} radius="md" />
                    </Grid.Col>
                    <Grid.Col span={{ base: 12, lg: 6 }}>
                        <Skeleton height={300} radius="md" />
                    </Grid.Col>
                </Grid>
            </div>
        );
    }

    return (
        <div style={{ padding: 20 }}>
            <Group justify="space-between" mb="lg">
                <Title order={2}>Дашборд</Title>
                <Select
                    value={period}
                    onChange={(val) => setPeriod(val || 'week')}
                    data={[
                        { value: 'day', label: 'За день' },
                        { value: 'week', label: 'За неделю' },
                        { value: 'month', label: 'За месяц' },
                    ]}
                    style={{ width: 140 }}
                />
            </Group>


            <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md" mb="xl">
                <StatCard
                    title="Всего пользователей"
                    value={stats.totalUsers}
                    icon={<IconUsers size={24} color="#3b82f6" />}
                    trend={+12}
                />
                <StatCard
                    title="Активные пользователи"
                    value={stats.activeUsers}
                    icon={<IconUserCheck size={24} color="#10b981" />}
                    trend={+5}
                />
                <StatCard
                    title="Трафик сегодня"
                    value={`${stats.todayTraffic} GB`}
                    icon={<IconChartPie size={24} color="#f59e0b" />}
                    trend={+8}
                />
                <StatCard
                    title="Всего трафика"
                    value={`${stats.totalTraffic} GB`}
                    icon={<IconChartPie size={24} color="#ef4444" />}
                    trend={+23}
                />
            </SimpleGrid>


            <Grid gutter="md" mb="xl">
                <Grid.Col span={{ base: 12, lg: 8 }}>
                    <Card shadow="sm" padding="lg" radius="md" withBorder>
                        <Text fw={500} size="lg" mb="md">
                            Динамика трафика
                        </Text>
                        <ResponsiveContainer width="100%" height={300}>
                            <AreaChart data={stats.trafficHistory}>
                                <defs>
                                    <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <RechartsTooltip />
                                <Area type="monotone" dataKey="value" stroke="#3b82f6" fillOpacity={1} fill="url(#colorTraffic)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </Card>
                </Grid.Col>
                <Grid.Col span={{ base: 12, lg: 4 }}>
                    <Card shadow="sm" padding="lg" radius="md" withBorder>
                        <Text fw={500} size="lg" mb="md">
                            Протоколы
                        </Text>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={stats.protocols}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                >
                                    {stats.protocols.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <RechartsTooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </Card>
                </Grid.Col>
            </Grid>


            <Card shadow="sm" padding="lg" radius="md" withBorder>
                <Group justify="space-between" mb="md">
                    <Text fw={500} size="lg">Активные подключения</Text>
                    <Button variant="subtle" size="xs" leftSection={<IconRefresh size={14} />}>
                        Обновить
                    </Button>
                </Group>
                <Table striped highlightOnHover>
                    <thead>
                    <tr>
                        <th style={{ textAlign: 'center' }}>Пользователь</th>
                        <th style={{ textAlign: 'center' }}>IP адрес</th>
                        <th style={{ textAlign: 'center' }}>Протокол</th>
                        <th style={{ textAlign: 'center' }}>Статус</th>
                        <th style={{ textAlign: 'center' }}>Использовано / Лимит</th>
                        <th style={{ textAlign: 'center' }}>Действует до</th>
                        <th style={{ width: 50, textAlign: 'center' }}></th>
                    </tr>
                    </thead>
                    <tbody>
                    {stats.activeConnections.map((conn, idx) => {
                        const usedPercent = (conn.usedTraffic / conn.dataLimit) * 100;
                        const isExpired = new Date(conn.expireAt) < new Date();
                        return (
                            <tr key={idx}>
                                <td style={{ textAlign: 'center' }}>{conn.username}</td>
                                <td style={{ textAlign: 'center' }}>{conn.ip}</td>
                                <td style={{ textAlign: 'center' }}>
                                    <Badge color="blue" variant="light">
                                        {conn.protocol}
                                    </Badge>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <Badge
                                        color={conn.status === 'online' ? 'green' : 'gray'}
                                        variant="light"
                                    >
                                        {conn.status === 'online' ? 'Онлайн' : 'Офлайн'}
                                    </Badge>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <Tooltip
                                        label={`${Math.round(conn.usedTraffic)} MB / ${Math.round(conn.dataLimit)} MB`}
                                        position="top"
                                    >
                                        <div style={{ display: 'inline-block', width: '100%', maxWidth: '180px' }}>
                                            <Progress
                                                value={usedPercent}
                                                color={usedPercent > 90 ? 'red' : usedPercent > 70 ? 'yellow' : 'blue'}
                                                size="sm"
                                                mb={4}
                                            />
                                            <Text size="xs" c="dimmed">
                                                {Math.round(conn.usedTraffic)} MB / {Math.round(conn.dataLimit)} MB
                                            </Text>
                                        </div>
                                    </Tooltip>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <Group gap="xs" justify="center">
                                        <Text size="sm" c={isExpired ? 'red' : undefined} component="span">
                                            {new Date(conn.expireAt).toLocaleDateString()}
                                        </Text>
                                        {isExpired && (
                                            <Badge color="red" size="xs">
                                                Просрочен
                                            </Badge>
                                        )}
                                    </Group>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <Menu withinPortal position="bottom-end" shadow="sm">
                                        <Menu.Target>
                                            <ActionIcon variant="subtle" color="gray">
                                                <IconDotsVertical size={16} />
                                            </ActionIcon>
                                        </Menu.Target>
                                        <Menu.Dropdown>
                                            <Menu.Item
                                                leftSection={<IconRefresh size={14} />}
                                                onClick={() => console.log('Сброс трафика для', conn.username)}
                                            >
                                                Сбросить трафик
                                            </Menu.Item>
                                            <Menu.Item
                                                leftSection={<IconLock size={14} />}
                                                onClick={() => console.log('Заблокировать', conn.username)}
                                            >
                                                Заблокировать
                                            </Menu.Item>
                                            <Menu.Item
                                                leftSection={<IconLockOpen size={14} />}
                                                onClick={() => console.log('Разблокировать', conn.username)}
                                            >
                                                Разблокировать
                                            </Menu.Item>
                                        </Menu.Dropdown>
                                    </Menu>
                                </td>
                            </tr>
                        );
                    })}
                    </tbody>
                </Table>
            </Card>
        </div>
    );
}