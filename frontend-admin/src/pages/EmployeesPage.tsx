import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Input, Typography, Space, message, Popconfirm, Tag, Avatar } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UserOutlined, TeamOutlined } from '@ant-design/icons';
import client from '../api/client';
import { Employee } from '../types';

const { Title } = Typography;

const EmployeesPage: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchEmployees = async () => {
    setLoading(true);
    try { const r = await client.get('/employees'); setEmployees(r.data); }
    catch { message.error('Gagal memuat data karyawan'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEmployees(); }, []);

  const handleSave = async (values: any) => {
    setSaving(true);
    try {
      if (editing) {
        const updateData: any = {};
        if (values.name) updateData.name = values.name;
        if (values.position) updateData.position = values.position;
        if (values.phone !== undefined) updateData.phone = values.phone;
        if (values.password) updateData.password = values.password;
        await client.patch(`/employees/${editing.id}`, updateData);
        message.success('Data karyawan berhasil diupdate!');
      } else {
        await client.post('/employees', values);
        message.success('Karyawan berhasil ditambahkan!');
      }
      setModalOpen(false); form.resetFields(); setEditing(null); fetchEmployees();
    } catch (e: any) { message.error(e?.response?.data?.message || 'Gagal menyimpan'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    try { await client.delete(`/employees/${id}`); message.success('Karyawan berhasil dihapus'); fetchEmployees(); }
    catch { message.error('Gagal menghapus karyawan'); }
  };

  const columns = [
    {
      title: 'Karyawan', key: 'name',
      render: (_: any, r: Employee) => (
        <Space>
          <Avatar src={r.photo ? `http://localhost:3000${r.photo}` : undefined} icon={<UserOutlined />} style={{ backgroundColor: '#f093fb' }} />
          <div><div style={{ fontWeight:600 }}>{r.name}</div><div style={{ fontSize:12, color:'#888' }}>{r.email}</div></div>
        </Space>
      ),
    },
    { title: 'Posisi', dataIndex: 'position', key: 'position', render: (v: string) => <Tag color="purple">{v}</Tag> },
    { title: 'No. HP', dataIndex: 'phone', key: 'phone', render: (v: string|null) => v || '-' },
    {
      title: 'Aksi', key: 'action', width: 120,
      render: (_: any, r: Employee) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => { setEditing(r); form.setFieldsValue({ name:r.name, position:r.position, phone:r.phone||'' }); setModalOpen(true); }} />
          <Popconfirm title="Hapus karyawan ini?" onConfirm={() => handleDelete(r.id)} okText="Ya" cancelText="Batal">
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <Title level={3} style={{ marginBottom:0, color:'#1a1a2e' }}><TeamOutlined style={{ marginRight:8 }} />Data Karyawan</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditing(null); form.resetFields(); setModalOpen(true); }}
          style={{ borderRadius:8, background:'linear-gradient(135deg,#f093fb,#f5576c)', border:'none' }}>Tambah Karyawan</Button>
      </div>
      <Card style={{ borderRadius:16, boxShadow:'0 4px 24px rgba(0,0,0,0.06)', border:'none' }}>
        <Table columns={columns} dataSource={employees} rowKey="id" loading={loading} pagination={{ pageSize:10 }} />
      </Card>
      <Modal title={editing ? 'Edit Karyawan' : 'Tambah Karyawan'} open={modalOpen} onCancel={() => { setModalOpen(false); form.resetFields(); setEditing(null); }} footer={null} centered>
        <Form form={form} onFinish={handleSave} layout="vertical" style={{ marginTop:16 }}>
          {!editing && (
            <>
              <Form.Item name="email" label="Email" rules={[{ required:true, type:'email', message:'Masukkan email valid' }]}>
                <Input placeholder="email@dexa.co.id" style={{ borderRadius:8 }} />
              </Form.Item>
              <Form.Item name="password" label="Password" rules={[{ required:true, message:'Masukkan password' }]}>
                <Input.Password placeholder="Password" style={{ borderRadius:8 }} />
              </Form.Item>
            </>
          )}
          <Form.Item name="name" label="Nama" rules={[{ required:!editing, message:'Masukkan nama' }]}>
            <Input placeholder="Nama lengkap" style={{ borderRadius:8 }} />
          </Form.Item>
          <Form.Item name="position" label="Posisi" rules={[{ required:!editing, message:'Masukkan posisi' }]}>
            <Input placeholder="Posisi/jabatan" style={{ borderRadius:8 }} />
          </Form.Item>
          <Form.Item name="phone" label="No. Handphone">
            <Input placeholder="081234567890" style={{ borderRadius:8 }} />
          </Form.Item>
          {editing && (
            <Form.Item name="password" label="Password Baru" extra="Kosongkan jika tidak ingin mengubah">
              <Input.Password placeholder="Password baru" style={{ borderRadius:8 }} />
            </Form.Item>
          )}
          <Space style={{ width:'100%', justifyContent:'flex-end' }}>
            <Button onClick={() => { setModalOpen(false); setEditing(null); }}>Batal</Button>
            <Button type="primary" htmlType="submit" loading={saving} style={{ background:'linear-gradient(135deg,#f093fb,#f5576c)', border:'none', borderRadius:8 }}>Simpan</Button>
          </Space>
        </Form>
      </Modal>
    </div>
  );
};

export default EmployeesPage;
