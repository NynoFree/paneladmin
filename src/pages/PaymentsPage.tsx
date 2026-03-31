import { useState } from 'react';
import {
    Container,
    Title,
    Card,
    Text,
    Group,
    Table,
    Badge,
    TextInput,
    Select,
    Pagination,
    SimpleGrid,
    Box,
    Button,
    Modal,
    Stack,
    Tooltip,
    ActionIcon,
    NumberInput,
    Textarea,
    Alert,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import {
    IconCurrencyRubel,
    IconCheck,
    IconClock,
    IconX,
    IconCopy,
    IconPlus,
} from '@tabler/icons-react';
import dayjs from 'dayjs';

interface Payment {
    id: string;
    date: string;
    username: string;
    amount: number;
    status: 'success' | 'pending' | 'failed';
    method: 'card' | 'crypto' | 'qiwi' | 'yoomoney';
    description?: string;
    paymentLink?: string;
}

const initialMockPayments: Payment[] = [
    {
        id: 'PAY-001',
        date: '2026-03-31',
        username: 'alex',
        amount: 599,
        status: 'success',
        method: 'card',
        description: 'Оплата подписки на месяц',
        paymentLink: '123',
    },
    {
        id: 'PAY-002',
        date: '2026-03-31',
        username: 'maria',
        amount: 1299,
        status: 'success',
        method: 'yoomoney',
        description: 'Годовая подписка',
        paymentLink: '123',
    },
    {
        id: 'PAY-003',
        date: '2026-03-31',
        username: 'kolya',
        amount: 599,
        status: 'pending',
        method: 'crypto',
        paymentLink: '123',
    },
    {
        id: 'PAY-004',
        date: '2026-03-31',
        username: 'olga',
        amount: 599,
        status: 'failed',
        method: 'card',
        description: 'Недостаточно средств',
        paymentLink: '123',
    },
];

const availableUsers = [
    { value: 'alex', label: 'alex' },
    { value: 'maria', label: 'maria' },
    { value: 'kolya', label: 'kolya' },
    { value: 'olga', label: 'olga' },
];

const statusColors = {
    success: 'green',
    pending: 'yellow',
    failed: 'red',
};

const statusLabels = {
    success: 'Оплачен',
    pending: 'Ожидает',
    failed: 'Отклонён',
};

const methodLabels = {
    card: 'Банковская карта',
    crypto: 'Криптовалюта',
    qiwi: 'QIWI',
    yoomoney: 'ЮMoney',
};

type PaymentFormValues = {
    username: string;
    amount: number;
    method: 'card' | 'crypto' | 'qiwi' | 'yoomoney';
    description?: string;
};

export default function PaymentsPage() {
    const [payments, setPayments] = useState<Payment[]>(initialMockPayments);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const [createModalOpened, setCreateModalOpened] = useState(false);
    const [creating, setCreating] = useState(false);
    const [notification, setNotification] = useState<{ message: string; color: string } | null>(null);

    const form = useForm<PaymentFormValues>({
        initialValues: {
            username: '',
            amount: 599,
            method: 'yoomoney',
            description: '',
        },
        validate: (values) => {
            const errors: Record<string, string> = {};
            if (!values.username) errors.username = 'Выберите пользователя';
            if (!values.amount || values.amount <= 0) errors.amount = 'Сумма должна быть больше 0';
            return errors;
        },
    });

    const filteredPayments = payments.filter((payment) => {
        const matchesSearch = payment.username.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter ? payment.status === statusFilter : true;
        return matchesSearch && matchesStatus;
    });

    const totalAmount = filteredPayments.reduce((sum, p) => sum + p.amount, 0);
    const successAmount = filteredPayments
        .filter(p => p.status === 'success')
        .reduce((sum, p) => sum + p.amount, 0);
    const pendingAmount = filteredPayments
        .filter(p => p.status === 'pending')
        .reduce((sum, p) => sum + p.amount, 0);

    const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);
    const paginatedPayments = filteredPayments.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const copyLink = (link: string | undefined) => {
        if (!link) {
            alert('Ссылка на оплату отсутствует');
            return;
        }
        navigator.clipboard.writeText(link);
        alert('Ссылка скопирована');
    };

    const generatePaymentLink = (paymentId: string) => {
        return `https://pay.example.com/invoice/${paymentId}`;
    };

    const handleCreatePayment = async (values: PaymentFormValues) => {
        setCreating(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 500));
            const newPaymentId = `PAY-${String(payments.length + 1).padStart(3, '0')}`;
            const newPayment: Payment = {
                id: newPaymentId,
                date: new Date().toISOString(),
                username: values.username,
                amount: values.amount,
                status: 'pending',
                method: values.method,
                description: values.description,
                paymentLink: generatePaymentLink(newPaymentId),
            };
            setPayments((prev) => [newPayment, ...prev]);
            setCreateModalOpened(false);
            form.reset();
            setNotification({ message: 'Платёж создан', color: 'green' });
            setTimeout(() => setNotification(null), 3000);
        } catch (error) {
            setNotification({ message: 'Ошибка создания платежа', color: 'red' });
            setTimeout(() => setNotification(null), 3000);
        } finally {
            setCreating(false);
        }
    };

    return (
        <Container fluid p="md">
            <Title order={2} mb="lg">Платежи</Title>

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

            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md" mb="xl">
                <Card withBorder shadow="sm" p="lg">
                    <Group justify="space-between">
                        <Text size="sm" c="dimmed">Общая сумма</Text>
                        <IconCurrencyRubel size={20} />
                    </Group>
                    <Text fw={700} size="xl">{totalAmount.toLocaleString()} ₽</Text>
                </Card>
                <Card withBorder shadow="sm" p="lg">
                    <Group justify="space-between">
                        <Text size="sm" c="dimmed">Успешные платежи</Text>
                        <IconCheck size={20} color="green" />
                    </Group>
                    <Text fw={700} size="xl" c="green">{successAmount.toLocaleString()} ₽</Text>
                </Card>
                <Card withBorder shadow="sm" p="lg">
                    <Group justify="space-between">
                        <Text size="sm" c="dimmed">Ожидающие</Text>
                        <IconClock size={20} color="orange" />
                    </Group>
                    <Text fw={700} size="xl" c="orange">{pendingAmount.toLocaleString()} ₽</Text>
                </Card>
            </SimpleGrid>

            <Group mb="md">
                <TextInput
                    placeholder="Поиск по пользователю"
                    value={search}
                    onChange={(e) => setSearch(e.currentTarget.value)}
                    style={{ flex: 1 }}
                />
                <Select
                    placeholder="Статус"
                    value={statusFilter}
                    onChange={setStatusFilter}
                    data={[
                        { value: 'success', label: 'Оплачен' },
                        { value: 'pending', label: 'Ожидает' },
                        { value: 'failed', label: 'Отклонён' },
                    ]}
                    clearable
                    style={{ width: 160 }}
                />
                <Button leftSection={<IconPlus size={16} />} onClick={() => setCreateModalOpened(true)}>
                    Создать платеж
                </Button>
            </Group>

            <Box style={{ overflowX: 'auto' }}>
                <Table striped highlightOnHover>
                    <thead>
                    <tr>
                        <th style={{ textAlign: 'center' }}>ID</th>
                        <th style={{ textAlign: 'center' }}>Дата</th>
                        <th style={{ textAlign: 'center' }}>Пользователь</th>
                        <th style={{ textAlign: 'center' }}>Сумма</th>
                        <th style={{ textAlign: 'center' }}>Статус</th>
                        <th style={{ textAlign: 'center' }}>Способ оплаты</th>
                        <th style={{ textAlign: 'center', width: 80 }}>Действия</th>
                    </tr>
                    </thead>
                    <tbody>
                    {paginatedPayments.map((payment) => (
                        <tr key={payment.id}>
                            <td style={{ textAlign: 'center' }}>{payment.id}</td>
                            <td style={{ textAlign: 'center' }}>{dayjs(payment.date).format('DD.MM.YYYY HH:mm')}</td>
                            <td style={{ textAlign: 'center' }}>{payment.username}</td>
                            <td style={{ textAlign: 'center' }}>{payment.amount.toLocaleString()} ₽</td>
                            <td style={{ textAlign: 'center' }}>
                                <Badge color={statusColors[payment.status]} variant="light">
                                    {statusLabels[payment.status]}
                                </Badge>
                            </td>
                            <td style={{ textAlign: 'center' }}>{methodLabels[payment.method]}</td>
                            <td style={{ textAlign: 'center' }}>
                                <Tooltip label="Скопировать ссылку на оплату">
                                    <ActionIcon variant="subtle" color="blue" onClick={() => copyLink(payment.paymentLink)}>
                                        <IconCopy size={18} />
                                    </ActionIcon>
                                </Tooltip>
                            </td>
                        </tr>
                    ))}
                    {paginatedPayments.length === 0 && (
                        <tr>
                            <td colSpan={7} style={{ textAlign: 'center' }}>
                                <Text c="dimmed" py="xl">Платежи не найдены</Text>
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

            <Modal
                opened={createModalOpened}
                onClose={() => {
                    setCreateModalOpened(false);
                    form.reset();
                }}
                title="Создание платежа"
                centered
            >
                <form onSubmit={form.onSubmit(handleCreatePayment)}>
                    <Stack>
                        <Select
                            label="Пользователь"
                            placeholder="Выберите пользователя"
                            data={availableUsers}
                            required
                            {...form.getInputProps('username')}
                        />
                        <NumberInput
                            label="Сумма (₽)"
                            placeholder="Введите сумму"
                            min={1}
                            required
                            {...form.getInputProps('amount')}
                        />
                        <Select
                            label="Способ оплаты"
                            data={[
                                { value: 'yoomoney', label: 'ЮMoney' },
                                { value: 'card', label: 'Банковская карта' },
                                { value: 'crypto', label: 'Криптовалюта' },
                                { value: 'qiwi', label: 'QIWI' },
                            ]}
                            required
                            {...form.getInputProps('method')}
                        />
                        <Textarea
                            label="Описание (необязательно)"
                            placeholder="Комментарий к платежу"
                            {...form.getInputProps('description')}
                        />
                        <Group justify="flex-end" mt="md">
                            <Button variant="default" onClick={() => setCreateModalOpened(false)}>
                                Отмена
                            </Button>
                            <Button type="submit" loading={creating}>
                                Создать
                            </Button>
                        </Group>
                    </Stack>
                </form>
            </Modal>
        </Container>
    );
}