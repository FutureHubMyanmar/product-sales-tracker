import Link from 'next/link';
import Image from 'next/image';
import { NavLink, Group, Text } from '@mantine/core'; // Remove AppShell from here

export default function Sidebar() {
  return (
    <> {/* Use a Fragment to return multiple elements */}
      <Group mb="md" style={{ justifyContent: 'center' }}>
        <Image
          src="/logo.png"
          alt="Company Logo"
          width={120}
          height={40}
          priority
        />
      </Group>
      <Group mb="md">
        <Text fw={700} c="white">Admin Panel</Text>
      </Group>
      <NavLink
        component={Link}
        href="/"
        label="Dashboard"
        active
        variant="filled"
        color="viber-purple"
      />
      <NavLink
        component={Link}
        href="/products"
        label="Products"
        variant="filled"
        color="viber-purple"
      />
      <NavLink
        component={Link}
        href="/categories"
        label="Categories"
        variant="filled"
        color="viber-purple"
      />
      <NavLink
        component={Link}
        href="/users"
        label="User Management"
        variant="filled"
        color="viber-purple"
      />
      <NavLink
        component={Link}
        href="/settings"
        label="Settings"
        variant="filled"
        color="viber-purple"
      />
      {/* Add more Mantine NavLink components as needed */}
    </>
  );
}