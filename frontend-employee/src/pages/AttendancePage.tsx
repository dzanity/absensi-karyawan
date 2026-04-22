import React, { useState, useEffect } from 'react';
import { Card, Button, Typography, Space, Tag, message, Spin, Row, Col, Statistic } from 'antd';
import { LoginOutlined, LogoutOutlined, ClockCircleOutlined, CheckCircleOutlined, CalendarOutlined } from '@ant-design/icons';
import client from '../api/client';
import { Attendance } from '../types';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const AttendancePage: React.FC = () => {
  const [today, setToday] = useState<Attendance | null>(null);
  const [loading, setLoading] = useState(true);
  const [clockingIn, setClockingIn] = useState(false);
  const [clockingOut, setClockingOut] = useState(false);
  const [currentTime, setCurrentTime] = useState(dayjs());

  const fetchToday = async () => {
    try {
      const res = await client.get('/attendance/today');
      setToday(res.data);
    } catch { /* no attendance today */ } finally { setLoading(false); }
  };

  useEffect(() => { fetchToday(); const t = setInterval(() => setCurrentTime(dayjs()), 1000); return () => clearInterval(t); }, []);

  const handleClockIn = async () => {
    setClockingIn(true);
    try { const r = await client.post('/attendance/clock-in'); setToday(r.data); message.success('Absen masuk berhasil!'); }
    catch (e: any) { message.error(e?.response?.data?.message || 'Gagal absen masuk'); }
    finally { setClockingIn(false); }
  };

  const handleClockOut = async () => {
    setClockingOut(true);
    try { const r = await client.post('/attendance/clock-out'); setToday(r.data); message.success('Absen pulang berhasil!'); }
    catch (e: any) { message.error(e?.response?.data?.message || 'Gagal absen pulang'); }
    finally { setClockingOut(false); }
  };

  const hasIn = !!today?.clock_in, hasOut = !!today?.clock_out;
  if (loading) return <div style={{ display:'flex',justifyContent:'center',alignItems:'center',minHeight:400 }}><Spin size="large" /></div>;

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <Title level={3} style={{ marginBottom: 24, color: '#1a1a2e' }}><ClockCircleOutlined style={{ marginRight: 8 }} />Absensi</Title>
      <Card style={{ borderRadius:16, background:'linear-gradient(135deg,#667eea,#764ba2)', border:'none', marginBottom:24, boxShadow:'0 8px 32px rgba(102,126,234,0.3)' }}>
        <div style={{ textAlign:'center', color:'#fff' }}>
          <CalendarOutlined style={{ fontSize:20, marginBottom:8 }} />
          <Title level={5} style={{ color:'rgba(255,255,255,0.8)', marginBottom:4 }}>{currentTime.format('dddd, DD MMMM YYYY')}</Title>
          <Title level={1} style={{ color:'#fff', marginBottom:0, fontSize:56, fontWeight:700, letterSpacing:2 }}>{currentTime.format('HH:mm:ss')}</Title>
        </div>
      </Card>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={12}>
          <Card style={{ borderRadius:12, textAlign:'center', border: hasIn ? '2px solid #52c41a' : '1px solid #f0f0f0' }}>
            <Statistic title={<Text style={{ fontSize:13 }}>Masuk</Text>} value={hasIn ? dayjs(today!.clock_in).format('HH:mm') : '--:--'} prefix={<LoginOutlined style={{ color: hasIn ? '#52c41a' : '#bbb' }} />} valueStyle={{ color: hasIn ? '#52c41a' : '#bbb', fontSize:28 }} />
            {hasIn && <Tag color="success" icon={<CheckCircleOutlined />} style={{ marginTop:8 }}>Tercatat</Tag>}
          </Card>
        </Col>
        <Col xs={12}>
          <Card style={{ borderRadius:12, textAlign:'center', border: hasOut ? '2px solid #1890ff' : '1px solid #f0f0f0' }}>
            <Statistic title={<Text style={{ fontSize:13 }}>Pulang</Text>} value={hasOut ? dayjs(today!.clock_out).format('HH:mm') : '--:--'} prefix={<LogoutOutlined style={{ color: hasOut ? '#1890ff' : '#bbb' }} />} valueStyle={{ color: hasOut ? '#1890ff' : '#bbb', fontSize:28 }} />
            {hasOut && <Tag color="processing" icon={<CheckCircleOutlined />} style={{ marginTop:8 }}>Tercatat</Tag>}
          </Card>
        </Col>
      </Row>
      <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
        {!hasIn && <Button type="primary" size="large" icon={<LoginOutlined />} onClick={handleClockIn} loading={clockingIn} block style={{ height:64, borderRadius:16, background:'linear-gradient(135deg,#43e97b,#38f9d7)', border:'none', fontWeight:700, fontSize:18, color:'#1a1a2e', boxShadow:'0 8px 25px rgba(67,233,123,0.3)' }}>ABSEN MASUK</Button>}
        {hasIn && !hasOut && <Button type="primary" size="large" icon={<LogoutOutlined />} onClick={handleClockOut} loading={clockingOut} block style={{ height:64, borderRadius:16, background:'linear-gradient(135deg,#fa709a,#fee140)', border:'none', fontWeight:700, fontSize:18, color:'#1a1a2e', boxShadow:'0 8px 25px rgba(250,112,154,0.3)' }}>ABSEN PULANG</Button>}
        {hasIn && hasOut && <Card style={{ borderRadius:16, textAlign:'center', background:'linear-gradient(135deg,#f5f7fa,#c3cfe2)', border:'none' }}><CheckCircleOutlined style={{ fontSize:48, color:'#52c41a', marginBottom:8 }} /><Title level={4} style={{ color:'#1a1a2e', marginBottom:4 }}>Absensi Hari Ini Selesai</Title><Text type="secondary">Masuk: {dayjs(today!.clock_in).format('HH:mm')} — Pulang: {dayjs(today!.clock_out).format('HH:mm')}</Text></Card>}
      </Space>
    </div>
  );
};

export default AttendancePage;
