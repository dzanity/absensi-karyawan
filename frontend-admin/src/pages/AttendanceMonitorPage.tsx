import React, { useState, useEffect } from 'react';
import { Card, Table, Typography, DatePicker, Button, Space, message, Tag, Avatar } from 'antd';
import { CalendarOutlined, SearchOutlined, EyeOutlined, UserOutlined } from '@ant-design/icons';
import client from '../api/client';
import { Attendance } from '../types';
import dayjs, { Dayjs } from 'dayjs';

const { Title } = Typography;
const { RangePicker } = DatePicker;

const AttendanceMonitorPage: React.FC = () => {
  const [data, setData] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs]>([dayjs().startOf('month'), dayjs()]);

  const fetchAll = async (from?: string, to?: string) => {
    setLoading(true);
    try {
      const params: any = {};
      if (from) params.from = from;
      if (to) params.to = to;
      const res = await client.get('/attendance/all', { params });
      setData(res.data);
    } catch { message.error('Gagal memuat data absensi'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleSearch = () => {
    if (dateRange[0] && dateRange[1]) {
      fetchAll(dateRange[0].format('YYYY-MM-DD'), dateRange[1].format('YYYY-MM-DD'));
    }
  };

  const columns = [
    { title: 'No', key: 'no', width: 50, render: (_: any, __: any, i: number) => i + 1 },
    {
      title: 'Karyawan', key: 'employee',
      render: (_: any, r: Attendance) => r.employee ? (
        <Space><Avatar size="small" icon={<UserOutlined />} style={{ backgroundColor:'#f093fb' }} /><span>{r.employee.name}</span></Space>
      ) : '-',
    },
    { title: 'Posisi', key: 'position', render: (_: any, r: Attendance) => r.employee ? <Tag color="purple">{r.employee.position}</Tag> : '-' },
    { title: 'Tanggal', dataIndex: 'date', key: 'date', render: (v: string) => dayjs(v).format('DD MMM YYYY') },
    { title: 'Masuk', dataIndex: 'clock_in', key: 'clock_in', render: (v: string | null) => v ? <Tag color="success">{dayjs(v).format('HH:mm')}</Tag> : <Tag>-</Tag> },
    { title: 'Pulang', dataIndex: 'clock_out', key: 'clock_out', render: (v: string | null) => v ? <Tag color="processing">{dayjs(v).format('HH:mm')}</Tag> : <Tag>-</Tag> },
    {
      title: 'Durasi', key: 'duration',
      render: (_: any, r: Attendance) => {
        if (!r.clock_in || !r.clock_out) return <Tag>-</Tag>;
        const h = dayjs(r.clock_out).diff(dayjs(r.clock_in), 'hour');
        const m = dayjs(r.clock_out).diff(dayjs(r.clock_in), 'minute') % 60;
        return <Tag color="geekblue">{h}j {m}m</Tag>;
      },
    },
  ];

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24, color: '#1a1a2e' }}><EyeOutlined style={{ marginRight: 8 }} />Monitoring Absensi</Title>
      <Card style={{ borderRadius: 16, boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: 'none' }}>
        <Space wrap style={{ marginBottom: 16 }}>
          <CalendarOutlined style={{ color: '#f093fb', fontSize: 16 }} />
          <RangePicker value={dateRange} onChange={(v) => { if (v && v[0] && v[1]) setDateRange([v[0], v[1]]); }} style={{ borderRadius: 8 }} format="DD MMM YYYY" />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} style={{ borderRadius: 8, background: 'linear-gradient(135deg,#f093fb,#f5576c)', border: 'none' }}>Cari</Button>
        </Space>
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={{ pageSize: 15 }} size="middle" />
      </Card>
    </div>
  );
};

export default AttendanceMonitorPage;
