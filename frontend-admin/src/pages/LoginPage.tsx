import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, message, Space } from 'antd';
import { MailOutlined, LockOutlined, SafetyOutlined } from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: { email: string; password: string }) => {
    setLoading(true);
    try {
      await login(values.email, values.password);
      message.success('Login berhasil!');
      navigate('/');
    } catch (error: any) {
      message.error(error?.response?.data?.message || error?.message || 'Login gagal');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg,#0c0c1d 0%,#1a1a3e 50%,#0d0d2b 100%)', padding:20 }}>
      <Card style={{ width:'100%', maxWidth:420, borderRadius:16, boxShadow:'0 20px 60px rgba(0,0,0,0.4)', border:'none', background:'rgba(255,255,255,0.95)', backdropFilter:'blur(20px)' }}>
        <Space orientation="vertical" size="large" style={{ width:'100%', textAlign:'center' }}>
          <div>
            <div style={{ width:70, height:70, borderRadius:'50%', background:'linear-gradient(135deg,#f093fb,#f5576c)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px', boxShadow:'0 8px 25px rgba(240,147,251,0.4)' }}>
              <SafetyOutlined style={{ fontSize:28, color:'#fff' }} />
            </div>
            <Title level={3} style={{ marginBottom:4, color:'#1a1a2e' }}>Admin HRD</Title>
            <Text type="secondary">Panel Monitoring Karyawan</Text>
          </div>
          <Form name="admin-login" onFinish={onFinish} layout="vertical" size="large" style={{ textAlign:'left' }}>
            <Form.Item name="email" rules={[{ required:true, message:'Masukkan email!' },{ type:'email', message:'Format email tidak valid!' }]}>
              <Input prefix={<MailOutlined style={{ color:'#f093fb' }} />} placeholder="Email admin" style={{ borderRadius:10, height:48 }} />
            </Form.Item>
            <Form.Item name="password" rules={[{ required:true, message:'Masukkan password!' }]}>
              <Input.Password prefix={<LockOutlined style={{ color:'#f093fb' }} />} placeholder="Password" style={{ borderRadius:10, height:48 }} />
            </Form.Item>
            <Form.Item style={{ marginBottom:0 }}>
              <Button type="primary" htmlType="submit" loading={loading} block style={{ height:48, borderRadius:10, background:'linear-gradient(135deg,#f093fb,#f5576c)', border:'none', fontWeight:600, fontSize:16, boxShadow:'0 4px 15px rgba(240,147,251,0.4)' }}>Masuk</Button>
            </Form.Item>
          </Form>
          <Text type="secondary" style={{ fontSize:12 }}>Dexa Group © 2024 • HRD Monitoring System</Text>
        </Space>
      </Card>
    </div>
  );
};

export default LoginPage;
