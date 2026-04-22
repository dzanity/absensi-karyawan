import React, { useState, useEffect } from 'react';
import {
  Card, Avatar, Typography, Button, Modal, Form, Input, Upload,
  Descriptions, Space, message, Spin, Tag
} from 'antd';
import {
  UserOutlined, PhoneOutlined, MailOutlined, EditOutlined,
  CameraOutlined, LockOutlined, IdcardOutlined
} from '@ant-design/icons';
import type { UploadProps } from 'antd';
import client from '../api/client';
import { Employee } from '../types';

const { Title, Text } = Typography;

const ProfilePage: React.FC = () => {
  const [profile, setProfile] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchProfile = async () => {
    try {
      const res = await client.get<Employee>('/employees/me');
      setProfile(res.data);
    } catch (err) {
      message.error('Gagal memuat profil');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (values: { phone?: string; password?: string }) => {
    setSaving(true);
    try {
      const updateData: any = {};
      if (values.phone) updateData.phone = values.phone;
      if (values.password) updateData.password = values.password;
      
      await client.patch('/employees/me/profile', updateData);
      message.success('Profil berhasil diupdate!');
      setEditModalOpen(false);
      form.resetFields();
      fetchProfile();
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Gagal mengupdate profil');
    } finally {
      setSaving(false);
    }
  };

  const uploadProps: UploadProps = {
    name: 'photo',
    action: 'http://localhost:3000/api/employees/me/photo',
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    showUploadList: false,
    onChange(info) {
      if (info.file.status === 'done') {
        message.success('Foto berhasil diupload!');
        fetchProfile();
      } else if (info.file.status === 'error') {
        message.error('Gagal mengupload foto');
      }
    },
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <Title level={3} style={{ marginBottom: 24, color: '#1a1a2e' }}>
        <UserOutlined style={{ marginRight: 8 }} />
        Profil Saya
      </Title>

      <Card
        style={{
          borderRadius: 16,
          boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)',
          border: 'none',
          overflow: 'hidden',
        }}
      >
        {/* Header Banner */}
        <div style={{
          background: 'linear-gradient(135deg, #667eea, #764ba2)',
          margin: '-24px -24px 0',
          padding: '40px 24px 60px',
          textAlign: 'center',
          position: 'relative',
        }}>
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <Avatar
              size={110}
              src={profile?.photo ? `http://localhost:3000${profile.photo}` : undefined}
              icon={!profile?.photo && <UserOutlined />}
              style={{
                border: '4px solid rgba(255,255,255,0.9)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                backgroundColor: '#e8e0f0',
              }}
            />
            <Upload {...uploadProps}>
              <Button
                type="primary"
                shape="circle"
                icon={<CameraOutlined />}
                size="small"
                style={{
                  position: 'absolute',
                  bottom: 4,
                  right: 4,
                  background: '#fff',
                  color: '#667eea',
                  border: '2px solid #667eea',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                }}
              />
            </Upload>
          </div>
          <Title level={4} style={{ color: '#fff', marginTop: 12, marginBottom: 4 }}>
            {profile?.name}
          </Title>
          <Tag color="rgba(255,255,255,0.2)" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)', fontSize: 13 }}>
            <IdcardOutlined style={{ marginRight: 4 }} />
            {profile?.position}
          </Tag>
        </div>

        {/* Details */}
        <div style={{ padding: '24px 0 0' }}>
          <Descriptions
            column={1}
            labelStyle={{ fontWeight: 600, color: '#555', width: 160 }}
            contentStyle={{ color: '#1a1a2e' }}
          >
            <Descriptions.Item label={<><MailOutlined style={{ marginRight: 6 }} /> Email</>}>
              {profile?.email}
            </Descriptions.Item>
            <Descriptions.Item label={<><PhoneOutlined style={{ marginRight: 6 }} /> No. HP</>}>
              {profile?.phone || <Text type="secondary" italic>Belum diisi</Text>}
            </Descriptions.Item>
            <Descriptions.Item label={<><IdcardOutlined style={{ marginRight: 6 }} /> Posisi</>}>
              {profile?.position}
            </Descriptions.Item>
          </Descriptions>

          <div style={{ marginTop: 24, textAlign: 'right' }}>
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => {
                form.setFieldsValue({ phone: profile?.phone || '' });
                setEditModalOpen(true);
              }}
              style={{
                borderRadius: 8,
                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                border: 'none',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
              }}
            >
              Edit Profil
            </Button>
          </div>
        </div>
      </Card>

      {/* Edit Modal */}
      <Modal
        title="Edit Profil"
        open={editModalOpen}
        onCancel={() => { setEditModalOpen(false); form.resetFields(); }}
        footer={null}
        centered
      >
        <Form
          form={form}
          onFinish={handleUpdateProfile}
          layout="vertical"
          style={{ marginTop: 16 }}
        >
          <Form.Item name="phone" label="Nomor Handphone">
            <Input
              prefix={<PhoneOutlined />}
              placeholder="081234567890"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password Baru"
            extra="Kosongkan jika tidak ingin mengubah password"
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Password baru"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="Konfirmasi Password"
            dependencies={['password']}
            rules={[
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Password tidak cocok'));
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Konfirmasi password baru"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={() => { setEditModalOpen(false); form.resetFields(); }}>
              Batal
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={saving}
              style={{
                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                border: 'none',
                borderRadius: 8,
              }}
            >
              Simpan
            </Button>
          </Space>
        </Form>
      </Modal>
    </div>
  );
};

export default ProfilePage;
