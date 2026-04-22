import React, { useState } from 'react';
import { Layout, Menu, Typography, Avatar, Dropdown, Button, Badge, Popover, List, Empty, Space } from 'antd';
import { TeamOutlined, CalendarOutlined, LogoutOutlined, BellOutlined, SafetyOutlined, UserOutlined } from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import dayjs from 'dayjs';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAllRead } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { key: '/', icon: <TeamOutlined />, label: 'Karyawan' },
    { key: '/attendance', icon: <CalendarOutlined />, label: 'Monitoring Absensi' },
  ];

  const notificationContent = (
    <div style={{ width: 320, maxHeight: 400, overflow: 'auto' }}>
      <div style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text strong>Notifikasi</Text>
        {unreadCount > 0 && <Button type="link" size="small" onClick={markAllRead}>Tandai semua dibaca</Button>}
      </div>
      {notifications.length === 0 ? <Empty description="Belum ada notifikasi" image={Empty.PRESENTED_IMAGE_SIMPLE} style={{ padding: 24 }} /> : (
        <List dataSource={notifications.slice(0, 20)} renderItem={(item) => (
          <List.Item style={{ padding: '10px 12px', background: item.read ? 'transparent' : 'rgba(240,147,251,0.05)' }}>
            <List.Item.Meta
              avatar={<Avatar size="small" icon={<UserOutlined />} style={{ background: '#f093fb' }} />}
              title={<Text style={{ fontSize: 13 }}>{item.message}</Text>}
              description={<Text type="secondary" style={{ fontSize: 11 }}>{dayjs(item.timestamp).format('DD/MM/YYYY HH:mm')}</Text>}
            />
          </List.Item>
        )} />
      )}
    </div>
  );

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider breakpoint="lg" collapsedWidth={window.innerWidth < 768 ? 0 : 80} collapsed={collapsed} onCollapse={setCollapsed}
        style={{ background: 'linear-gradient(180deg,#1a0a2e 0%,#2d1b4e 100%)', boxShadow: '2px 0 10px rgba(0,0,0,0.1)', position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 100 }}>
        <div style={{ padding: '20px 16px', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          {!collapsed ? (<><div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg,#f093fb,#f5576c)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}><SafetyOutlined style={{ color: '#fff', fontSize: 20 }} /></div><Text style={{ color: '#fff', display: 'block', fontWeight: 600, fontSize: 14 }}>Admin HRD</Text></>) : (
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#f093fb,#f5576c)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><SafetyOutlined style={{ color: '#fff', fontSize: 16 }} /></div>
          )}
        </div>
        <Menu theme="dark" mode="inline" selectedKeys={[location.pathname]} items={menuItems} onClick={({ key }) => navigate(key)}
          style={{ background: 'transparent', border: 'none', marginTop: 8 }} />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? (window.innerWidth < 768 ? 0 : 80) : 200, transition: 'margin 0.2s' }}>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', position: 'sticky', top: 0, zIndex: 50 }}>
          <Text strong style={{ fontSize: 16, color: '#1a1a2e' }}>{menuItems.find(i => i.key === location.pathname)?.label || 'Admin HRD'}</Text>
          <Space size="middle">
            <Popover content={notificationContent} trigger="click" placement="bottomRight" arrow>
              <Badge count={unreadCount} size="small" offset={[-2, 2]}>
                <Button type="text" icon={<BellOutlined style={{ fontSize: 18 }} />} />
              </Badge>
            </Popover>
            <Dropdown menu={{ items: [{ key: 'logout', icon: <LogoutOutlined />, label: 'Logout', danger: true }], onClick: () => { logout(); navigate('/login'); } }} placement="bottomRight">
              <Button type="text" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar size="small" style={{ background: 'linear-gradient(135deg,#f093fb,#f5576c)' }} icon={<UserOutlined />} />
                <Text>{user?.email}</Text>
              </Button>
            </Dropdown>
          </Space>
        </Header>
        <Content style={{ margin: 24, minHeight: 'calc(100vh - 112px)' }}><Outlet /></Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
