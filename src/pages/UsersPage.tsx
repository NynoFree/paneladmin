import { useState, useEffect } from 'react';
import {
    Container,
    Title,
    Button,
    Group,
    TextInput,
    Select,
    Table,
    Badge,
    ActionIcon,
    Menu,
    Modal,
    Text,
    NumberInput,
    Switch,
    Tabs,
    Textarea,
    LoadingOverlay,
    Pagination,
    Box,
    Tooltip,
    Progress,
    Divider,
    Stack,
    Checkbox,
    Alert,
    useMantineTheme,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { useForm } from '@mantine/form';
import {
    IconPlus,
    IconEdit,
    IconTrash,
    IconRefresh,
    IconLock,
    IconLockOpen,
    IconDotsVertical,
    IconCopy,
    IconFileExport,
    IconCheck,
    IconX,
} from '@tabler/icons-react';
import dayjs from 'dayjs';

interface User {
    id: string;
    username: string;
    status: 'active' | 'disabled';
    usedTraffic: number;
    dataLimit: number | null;
    expireAt: string | null;
    protocol: 'vless' | 'vmess' | 'trojan' | 'shadowsocks';
    nodeIds: string[];
    description?: string;
}

const mockUsers: User[] = [
    {
        id: '1',
        username: 'alex',
        status: 'active',
        usedTraffic: 575,
        dataLimit: 2048,
        expireAt: '2026-03-31',
        protocol: 'vless',
        nodeIds: ['node1', 'node2'],
        description: 'VIP клиент',
    },
    {
        id: '2',
        username: 'maria',
        status: 'active',
        usedTraffic: 400,
        dataLimit: 5120,
        expireAt: '2026-03-31',
        protocol: 'vmess',
        nodeIds: ['node1'],
    },
    {
        id: '3',
        username: 'kolya',
        status: 'disabled',
        usedTraffic: 980,
        dataLimit: 10240,
        expireAt: '2026-03-31',
        protocol: 'trojan',
        nodeIds: ['node2'],
    },
    {
        id: '4',
        username: 'olga',
        status: 'active',
        usedTraffic: 165,
        dataLimit: null,
        expireAt: null,
        protocol: 'shadowsocks',
        nodeIds: ['node1', 'node2'],
    },
];

const availableNodes = [
    { value: 'node1', label: 'Основной сервер (RU)' },
    { value: 'node2', label: 'Резервный сервер (NL)' },
];

type UserFormValues = {
    username: string;
    status: 'active' | 'disabled';
    dataLimit: number | undefined;
    unlimitedTraffic: boolean;
    expireAt: Date | null;
    noExpire: boolean;
    protocol: 'vless' | 'vmess' | 'trojan' | 'shadowsocks';
    nodeIds: string[];
    description: string;
};

export default function UsersPage() {
    const theme = useMantineTheme();
    const [users, setUsers] = useState<User[]>(mockUsers);
    const [loading, setLoading] = useState(false);
    const [modalOpened, setModalOpened] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [deleteModalOpened, setDeleteModalOpened] = useState(false);
    const [userToDelete, setUserToDelete] = useState<User | null>(null);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
    const [bulkActionLoading, setBulkActionLoading] = useState(false);
    const [bulkDeleteModalOpened, setBulkDeleteModalOpened] = useState(false);
    const [notification, setNotification] = useState<{ message: string; color: string } | null>(null);

    const validateForm = (values: UserFormValues) => {
        const errors: Record<string, string> = {};

        if (!values.username || values.username.trim().length < 3) {
            errors.username = 'Имя должно содержать минимум 3 символа';
        } else if (values.username.length > 32) {
            errors.username = 'Имя не должно превышать 32 символа';
        }

        if (!values.unlimitedTraffic && (values.dataLimit === undefined || values.dataLimit <= 0)) {
            errors.dataLimit = 'Лимит должен быть положительным числом';
        }

        return errors;
    };

    const form = useForm<UserFormValues>({
        initialValues: {
            username: '',
            status: 'active',
            dataLimit: 10,
            unlimitedTraffic: false,
            expireAt: null,
            noExpire: true,
            protocol: 'vless',
            nodeIds: [],
            description: '',
        },
        validate: validateForm,
    });

    const filteredUsers = users.filter((user) => {
        const matchesSearch = user.username.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter ? user.status === statusFilter : true;
        return matchesSearch && matchesStatus;
    });

    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    const paginatedUsers = filteredUsers.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const formatTraffic = (mb: number) => {
        if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`;
        return `${mb} MB`;
    };

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return 'Бессрочно';
        return dayjs(dateStr).format('DD.MM.YYYY');
    };

    const selectAllOnPage = () => {
        const newSelected = new Set(selectedUsers);
        paginatedUsers.forEach((user) => newSelected.add(user.id));
        setSelectedUsers(newSelected);
    };

    const deselectAllOnPage = () => {
        const newSelected = new Set(selectedUsers);
        paginatedUsers.forEach((user) => newSelected.delete(user.id));
        setSelectedUsers(newSelected);
    };

    const toggleSelectUser = (userId: string) => {
        const newSelected = new Set(selectedUsers);
        if (newSelected.has(userId)) {
            newSelected.delete(userId);
        } else {
            newSelected.add(userId);
        }
        setSelectedUsers(newSelected);
    };

    const isAllSelectedOnPage = paginatedUsers.length > 0 && paginatedUsers.every((user) => selectedUsers.has(user.id));

    const handleBulkAction = async (action: 'block' | 'unblock' | 'resetTraffic' | 'delete') => {
        if (selectedUsers.size === 0) return;
        if (action === 'delete') {
            setBulkDeleteModalOpened(true);
            return;
        }
        setBulkActionLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 500));
            setUsers((prev) =>
                prev.map((user) => {
                    if (!selectedUsers.has(user.id)) return user;
                    switch (action) {
                        case 'block':
                            return { ...user, status: 'disabled' as const };
                        case 'unblock':
                            return { ...user, status: 'active' as const };
                        case 'resetTraffic':
                            return { ...user, usedTraffic: 0 };
                        default:
                            return user;
                    }
                })
            );
            setNotification({ message: `Выполнено для ${selectedUsers.size} пользователей`, color: 'green' });
            setTimeout(() => setNotification(null), 3000);
            setSelectedUsers(new Set());
        } catch (error) {
            setNotification({ message: 'Ошибка выполнения операции', color: 'red' });
            setTimeout(() => setNotification(null), 3000);
        } finally {
            setBulkActionLoading(false);
        }
    };

    const confirmBulkDelete = async () => {
        if (selectedUsers.size === 0) return;
        setBulkActionLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 500));
            setUsers((prev) => prev.filter((user) => !selectedUsers.has(user.id)));
            setNotification({ message: `Удалено ${selectedUsers.size} пользователей`, color: 'green' });
            setTimeout(() => setNotification(null), 3000);
            setSelectedUsers(new Set());
            setBulkDeleteModalOpened(false);
        } catch (error) {
            setNotification({ message: 'Ошибка удаления', color: 'red' });
            setTimeout(() => setNotification(null), 3000);
        } finally {
            setBulkActionLoading(false);
        }
    };

    const escapeCSV = (value: string | number): string => {
        if (value === undefined || value === null) return '';
        const str = String(value);
        if (str.includes(';') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    };

    const exportToCSV = () => {
        const headers = [
            'Имя пользователя',
            'Статус',
            'Использовано (МБ)',
            'Лимит (МБ)',
            'Дата истечения',
            'Протокол',
            'Описание',
        ];
        const rows = filteredUsers.map((user) => [
            user.username,
            user.status === 'active' ? 'Активен' : 'Заблокирован',
            user.usedTraffic,
            user.dataLimit === null ? 'Безлимит' : user.dataLimit,
            user.expireAt ? dayjs(user.expireAt).format('DD.MM.YYYY') : 'Бессрочно',
            user.protocol.toUpperCase(),
            user.description || '',
        ].map(escapeCSV));
        const delimiter = ';';
        const csvContent = [
            headers.map(escapeCSV).join(delimiter),
            ...rows.map(row => row.join(delimiter)),
        ].join('\n');
        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `users_export_${dayjs().format('YYYY-MM-DD')}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const resetForm = () => {
        if (editingUser) {
            let expireAtValue: Date | null = null;
            if (editingUser.expireAt) {
                const parsed = new Date(editingUser.expireAt);
                if (!isNaN(parsed.getTime())) {
                    expireAtValue = parsed;
                }
            }
            form.setValues({
                username: editingUser.username,
                status: editingUser.status,
                dataLimit: editingUser.dataLimit ? editingUser.dataLimit / 1024 : undefined,
                unlimitedTraffic: editingUser.dataLimit === null,
                expireAt: expireAtValue,
                noExpire: editingUser.expireAt === null,
                protocol: editingUser.protocol,
                nodeIds: editingUser.nodeIds ?? [],
                description: editingUser.description || '',
            });
        } else {
            form.reset();
        }
    };

    const openModal = (user?: User) => {
        setEditingUser(user || null);
        setModalOpened(true);
    };

    useEffect(() => {
        if (modalOpened) {
            resetForm();
        }
    }, [modalOpened, editingUser]);

    const handleSaveUser = async (values: UserFormValues) => {
        setLoading(true);
        try {
            const username = values.username.trim();
            if (!username) throw new Error('Имя пользователя обязательно');

            let dataLimitValue: number | null = null;
            if (!values.unlimitedTraffic) {
                const limit = values.dataLimit;
                if (typeof limit !== 'number' || isNaN(limit) || limit <= 0) {
                    throw new Error('Лимит трафика должен быть положительным числом');
                }
                dataLimitValue = limit * 1024;
            }

            let expireAtValue: string | null = null;
            if (!values.noExpire && values.expireAt) {
                let dateObj: Date | null = null;
                if (values.expireAt instanceof Date) {
                    dateObj = values.expireAt;
                } else if (typeof values.expireAt === 'string') {
                    const parsed = new Date(values.expireAt);
                    if (!isNaN(parsed.getTime())) {
                        dateObj = parsed;
                    }
                }
                if (!dateObj || isNaN(dateObj.getTime())) {
                    throw new Error('Некорректная дата истечения');
                }
                expireAtValue = dateObj.toISOString();
            }

            const nodeIds = Array.isArray(values.nodeIds) ? values.nodeIds : [];

            const newUser: User = {
                id: editingUser ? editingUser.id : Date.now().toString(),
                username,
                status: values.status,
                usedTraffic: editingUser ? editingUser.usedTraffic : 0,
                dataLimit: dataLimitValue,
                expireAt: expireAtValue,
                protocol: values.protocol,
                nodeIds,
                description: values.description || '',
            };

            await new Promise((resolve) => setTimeout(resolve, 500));

            if (editingUser) {
                setUsers((prev) => prev.map((u) => (u.id === editingUser.id ? newUser : u)));
            } else {
                setUsers((prev) => [newUser, ...prev]);
            }
            setModalOpened(false);
        } catch (error) {
            console.error('Ошибка сохранения:', error);
            setNotification({
                message: error instanceof Error ? error.message : 'Ошибка сохранения',
                color: 'red',
            });
            setTimeout(() => setNotification(null), 3000);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async () => {
        if (!userToDelete) return;
        setLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 500));
            setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id));
            setDeleteModalOpened(false);
            setUserToDelete(null);
        } catch (error) {
            setNotification({ message: 'Ошибка удаления', color: 'red' });
            setTimeout(() => setNotification(null), 3000);
        } finally {
            setLoading(false);
        }
    };

    const handleResetTraffic = async (userId: string) => {
        setLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 500));
            setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, usedTraffic: 0 } : u)));
        } catch (error) {
            setNotification({ message: 'Ошибка сброса трафика', color: 'red' });
            setTimeout(() => setNotification(null), 3000);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleStatus = async (userId: string) => {
        setLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 500));
            setUsers((prev) =>
                prev.map((u) =>
                    u.id === userId
                        ? { ...u, status: u.status === 'active' ? 'disabled' : 'active' }
                        : u
                )
            );
        } catch (error) {
            setNotification({ message: 'Ошибка изменения статуса', color: 'red' });
            setTimeout(() => setNotification(null), 3000);
        } finally {
            setLoading(false);
        }
    };

    const copySubscription = (username: string) => {
        const url = `https://your-panel.com/sub/${username}`;
        navigator.clipboard.writeText(url);
        alert('Ссылка скопирована');
    };

    return (
        <Container fluid p="md">
            <LoadingOverlay visible={loading || bulkActionLoading} />
            {notification && (
                <Alert
                    color={notification.color}
                    icon={notification.color === 'green' ? <IconCheck size={16} /> : <IconX size={16} />}
                    mb="md"
                    withCloseButton
                    onClose={() => setNotification(null)}
                >
                    {notification.message}
                </Alert>
            )}

            <Group justify="space-between" mb="lg">
                <Title order={2}>Управление пользователями</Title>
                <Group>
                    <Button leftSection={<IconPlus size={16} />} onClick={() => openModal()}>
                        Создать
                    </Button>
                </Group>
            </Group>

            <Group mb="md">
                <TextInput
                    placeholder="Поиск по имени"
                    value={search}
                    onChange={(e) => setSearch(e.currentTarget.value)}
                    style={{ flex: 1 }}
                />
                <Select
                    placeholder="Статус"
                    value={statusFilter}
                    onChange={setStatusFilter}
                    data={[
                        { value: 'active', label: 'Активен' },
                        { value: 'disabled', label: 'Заблокирован' },
                    ]}
                    clearable
                    style={{ width: 160 }}
                />
                <Button leftSection={<IconFileExport size={16} />} variant="outline" onClick={exportToCSV}>
                    Экспорт CSV
                </Button>
            </Group>

            {selectedUsers.size > 0 && (
                <Group mb="md" p="xs" bg={theme.colors.gray[0]} style={{ borderRadius: theme.radius.sm }}>
                    <Text size="sm" fw={500}>Выбрано: {selectedUsers.size}</Text>
                    <Group gap="xs">
                        <Button size="xs" variant="outline" color="green" onClick={() => handleBulkAction('unblock')} leftSection={<IconLockOpen size={14} />}>Разблокировать</Button>
                        <Button size="xs" variant="outline" color="orange" onClick={() => handleBulkAction('block')} leftSection={<IconLock size={14} />}>Заблокировать</Button>
                        <Button size="xs" variant="outline" color="blue" onClick={() => handleBulkAction('resetTraffic')} leftSection={<IconRefresh size={14} />}>Сбросить трафик</Button>
                        <Button size="xs" variant="outline" color="red" onClick={() => handleBulkAction('delete')} leftSection={<IconTrash size={14} />}>Удалить</Button>
                    </Group>
                </Group>
            )}

            <Box style={{ overflowX: 'auto' }}>
                <Table striped highlightOnHover>
                    <thead>
                    <tr>
                        <th style={{ width: 40, textAlign: 'center' }}>
                            <Checkbox checked={isAllSelectedOnPage} onChange={(e) => e.currentTarget.checked ? selectAllOnPage() : deselectAllOnPage()} />
                        </th>
                        <th style={{ textAlign: 'center' }}>Имя</th>
                        <th style={{ textAlign: 'center' }}>Статус</th>
                        <th style={{ textAlign: 'center' }}>Использовано / Лимит</th>
                        <th style={{ textAlign: 'center' }}>Действует до</th>
                        <th style={{ textAlign: 'center' }}>Протокол</th>
                        <th style={{ width: 50, textAlign: 'center' }}></th>
                    </tr>
                    </thead>
                    <tbody>
                    {paginatedUsers.map((user) => {
                        const usedPercent = user.dataLimit ? (user.usedTraffic / user.dataLimit) * 100 : 0;
                        const isExpired = user.expireAt && new Date(user.expireAt) < new Date();
                        return (
                            <tr key={user.id}>
                                <td style={{ textAlign: 'center' }}>
                                    <Checkbox checked={selectedUsers.has(user.id)} onChange={() => toggleSelectUser(user.id)} />
                                </td>
                                <td style={{ textAlign: 'center' }}>{user.username}</td>
                                <td style={{ textAlign: 'center' }}>
                                    <Badge color={user.status === 'active' ? 'green' : 'red'}>{user.status === 'active' ? 'Активен' : 'Заблокирован'}</Badge>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <Tooltip label={`${formatTraffic(user.usedTraffic)} / ${user.dataLimit ? formatTraffic(user.dataLimit) : '∞'}`} position="top">
                                        <Box style={{ minWidth: 150, display: 'inline-block' }}>
                                            {user.dataLimit !== null ? (
                                                <>
                                                    <Progress value={usedPercent} color={usedPercent > 90 ? 'red' : usedPercent > 70 ? 'yellow' : 'blue'} size="sm" mb={4} />
                                                    <Text size="xs" c="dimmed">{formatTraffic(user.usedTraffic)} / {formatTraffic(user.dataLimit)}</Text>
                                                </>
                                            ) : (
                                                <Text size="xs" c="dimmed">Безлимит / {formatTraffic(user.usedTraffic)}</Text>
                                            )}
                                        </Box>
                                    </Tooltip>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <Group gap="xs" justify="center">
                                        <Text size="sm" c={isExpired ? 'red' : undefined}>{formatDate(user.expireAt)}</Text>
                                        {isExpired && <Badge color="red" size="xs">Просрочен</Badge>}
                                    </Group>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <Badge color="blue" variant="light">{user.protocol.toUpperCase()}</Badge>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <Menu withinPortal position="bottom-end" shadow="sm">
                                        <Menu.Target>
                                            <ActionIcon variant="subtle" color="gray"><IconDotsVertical size={16} /></ActionIcon>
                                        </Menu.Target>
                                        <Menu.Dropdown>
                                            <Menu.Item leftSection={<IconEdit size={14} />} onClick={() => openModal(user)}>Редактировать</Menu.Item>
                                            <Menu.Item leftSection={<IconCopy size={14} />} onClick={() => copySubscription(user.username)}>Скопировать подписку</Menu.Item>
                                            <Menu.Item leftSection={<IconRefresh size={14} />} onClick={() => handleResetTraffic(user.id)}>Сбросить трафик</Menu.Item>
                                            <Menu.Item leftSection={user.status === 'active' ? <IconLock size={14} /> : <IconLockOpen size={14} />} onClick={() => handleToggleStatus(user.id)}>
                                                {user.status === 'active' ? 'Заблокировать' : 'Разблокировать'}
                                            </Menu.Item>
                                            <Menu.Divider />
                                            <Menu.Item leftSection={<IconTrash size={14} />} color="red" onClick={() => { setUserToDelete(user); setDeleteModalOpened(true); }}>Удалить</Menu.Item>
                                        </Menu.Dropdown>
                                    </Menu>
                                </td>
                            </tr>
                        );
                    })}
                    {paginatedUsers.length === 0 && (
                        <tr>
                            <td colSpan={7} style={{ textAlign: 'center' }}>
                                <Text c="dimmed" py="xl">Пользователи не найдены</Text>
                            </td>
                        </tr>
                    )}
                    </tbody>
                </Table>
            </Box>

            {totalPages > 1 && (
                <Group justify="center" mt="md">
                    <Pagination total={totalPages} value={currentPage} onChange={setCurrentPage} />
                </Group>
            )}

            <Modal opened={modalOpened} onClose={() => setModalOpened(false)} title={editingUser ? 'Редактировать пользователя' : 'Создать пользователя'} size="lg" centered>
                <form onSubmit={form.onSubmit(handleSaveUser)}>
                    <Tabs defaultValue="basic">
                        <Tabs.List>
                            <Tabs.Tab value="basic">Основное</Tabs.Tab>
                            <Tabs.Tab value="advanced">Дополнительно</Tabs.Tab>
                        </Tabs.List>

                        <Tabs.Panel value="basic" pt="md">
                            <Stack>
                                <TextInput label="Имя пользователя" placeholder="username" required {...form.getInputProps('username')} />
                                <Select label="Статус" data={[{ value: 'active', label: 'Активен' }, { value: 'disabled', label: 'Заблокирован' }]} {...form.getInputProps('status')} />
                                <Divider label="Трафик" labelPosition="center" />
                                <Switch label="Безлимитный трафик" {...form.getInputProps('unlimitedTraffic', { type: 'checkbox' })} />
                                {!form.values.unlimitedTraffic && (
                                    <NumberInput label="Лимит трафика (GB)" placeholder="Введите лимит" min={0} step={1} required {...form.getInputProps('dataLimit')} />
                                )}
                                <Divider label="Срок действия" labelPosition="center" />
                                <Switch label="Бессрочный доступ" {...form.getInputProps('noExpire', { type: 'checkbox' })} />
                                {!form.values.noExpire && (
                                    <DatePickerInput label="Дата истечения" placeholder="Выберите дату" clearable minDate={new Date()} maxDate={new Date(2030, 11, 31)} valueFormat="DD.MM.YYYY" {...form.getInputProps('expireAt')} />
                                )}
                            </Stack>
                        </Tabs.Panel>

                        <Tabs.Panel value="advanced" pt="md">
                            <Stack>
                                <Select label="Протокол" data={[{ value: 'vless', label: 'VLESS' }, { value: 'vmess', label: 'VMess' }, { value: 'trojan', label: 'Trojan' }, { value: 'shadowsocks', label: 'Shadowsocks' }]} {...form.getInputProps('protocol')} />
                                <Select label="Узлы" data={availableNodes} multiple {...form.getInputProps('nodeIds')} />
                                <Textarea label="Описание" placeholder="Комментарий к пользователю" rows={3} {...form.getInputProps('description')} />
                            </Stack>
                        </Tabs.Panel>
                    </Tabs>

                    <Group justify="flex-end" mt="xl">
                        <Button variant="default" onClick={() => setModalOpened(false)}>Отмена</Button>
                        <Button type="submit" loading={loading}>{editingUser ? 'Сохранить' : 'Создать'}</Button>
                    </Group>
                </form>
            </Modal>

            <Modal opened={deleteModalOpened} onClose={() => setDeleteModalOpened(false)} title="Удаление пользователя" centered>
                <Text>Вы уверены, что хотите удалить пользователя <b>{userToDelete?.username}</b>? Это действие необратимо.</Text>
                <Group justify="flex-end" mt="lg">
                    <Button variant="default" onClick={() => setDeleteModalOpened(false)}>Отмена</Button>
                    <Button color="red" onClick={handleDeleteUser}>Удалить</Button>
                </Group>
            </Modal>

            <Modal opened={bulkDeleteModalOpened} onClose={() => setBulkDeleteModalOpened(false)} title="Массовое удаление" centered>
                <Text>Вы уверены, что хотите удалить <b>{selectedUsers.size}</b> пользователей? Это действие необратимо.</Text>
                <Group justify="flex-end" mt="lg">
                    <Button variant="default" onClick={() => setBulkDeleteModalOpened(false)}>Отмена</Button>
                    <Button color="red" onClick={confirmBulkDelete} loading={bulkActionLoading}>Удалить всех</Button>
                </Group>
            </Modal>
        </Container>
    );
}