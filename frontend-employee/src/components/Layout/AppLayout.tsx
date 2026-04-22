import React, { useState } from 'react';
import { Layout, Menu, Typography, Avatar, Dropdown, Button, theme } from 'antd';
import { UserOutlined, ClockCircleOutlined, FileTextOutlined, LogoutOutlined, MenuOutlined } from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

const AppLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    { key: '/', icon: <UserOutlined />, label: 'Profil' },
    { key: '/attendance', icon: <ClockCircleOutlined />, label: 'Absensi' },
    { key: '/summary', icon: <FileTextOutlined />, label: 'Summary' },
  ];

  const userMenu = {
    items: [
      { key: 'logout', icon: <LogoutOutlined />, label: 'Logout', danger: true },
    ],
    onClick: () => { logout(); navigate('/login'); },
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        breakpoint="lg"
        collapsedWidth={window.innerWidth < 768 ? 0 : 80}
        collapsed={collapsed}
        onCollapse={setCollapsed}
        style={{
          background: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)',
          boxShadow: '2px 0 10px rgba(0,0,0,0.1)',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 100,
        }}
      >
        <div style={{ padding: '20px 16px', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          {!collapsed && (
            <>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg,#667eea,#764ba2)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                <ClockCircleOutlined style={{ color: '#fff', fontSize: 20 }} />
              </div>
              <Text style={{ color: '#fff', display: 'block', fontWeight: 600, fontSize: 14 }}>Absensi WFH</Text>
            </>
          )}
          {collapsed && (
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#667eea,#764ba2)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <ClockCircleOutlined style={{ color: '#fff', fontSize: 16 }} />
            </div>
          )}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ background: 'transparent', border: 'none', marginTop: 8 }}
        />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? (window.innerWidth < 768 ? 0 : 80) : 200, transition: 'margin 0.2s' }}>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', position: 'sticky', top: 0, zIndex: 50 }}>
          <Text strong style={{ fontSize: 16, color: '#1a1a2e' }}>
            {menuItems.find(i => i.key === location.pathname)?.label || 'Absensi Karyawan'}
          </Text>
          <Dropdown menu={userMenu} placement="bottomRight">
            <Button type="text" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Avatar size="small" style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)' }} icon={<UserOutlined />} />
              <Text style={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</Text>
            </Button>
          </Dropdown>
        </Header>
        <Content style={{ margin: 24, minHeight: 'calc(100vh - 112px)' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;
