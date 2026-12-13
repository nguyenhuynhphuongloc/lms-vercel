import type { CollectionConfig } from 'payload'

export const Consultations: CollectionConfig = {
  slug: 'consultations',
  labels: {
    singular: 'Đăng ký tư vấn',
    plural: 'Đăng ký tư vấn',
  },
  admin: {
    useAsTitle: 'fullName',
    defaultColumns: ['fullName', 'phone', 'goal', 'studyMode', 'status', 'createdAt'],
    description: 'Danh sách học viên đăng ký tư vấn lộ trình VSTEP / APTIS từ trang chủ.',
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: 'fullName',
      type: 'text',
      required: true,
      label: 'Họ và tên',
    },
    {
      name: 'phone',
      type: 'text',
      required: true,
      label: 'Số điện thoại',
    },
    {
      name: 'goal',
      type: 'text',
      label: 'Mục tiêu',
    },
    {
      name: 'studyMode',
      type: 'text',
      label: 'Hình thức học mong muốn',
    },
    {
      name: 'note',
      type: 'textarea',
      label: 'Ghi chú của học viên',
    },
    {
      name: 'consent',
      type: 'checkbox',
      defaultValue: true,
      label: 'Đồng ý liên hệ tư vấn qua SĐT / Zalo',
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      label: 'Trạng thái xử lý',
      admin: {
        position: 'sidebar',
      },
      options: [
        { label: 'Mới đăng ký', value: 'new' },
        { label: 'Đã liên hệ', value: 'contacted' },
        { label: 'Đã xếp lịch test', value: 'scheduled' },
        { label: 'Đã ghi danh', value: 'enrolled' },
        { label: 'Chưa liên hệ được / Hủy', value: 'cancelled' },
      ],
    },
    {
      name: 'source',
      type: 'text',
      defaultValue: 'Landing Page',
      label: 'Nguồn đăng ký',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'adminNote',
      type: 'textarea',
      label: 'Ghi chú nội bộ (Tư vấn viên)',
    },
  ],
}

