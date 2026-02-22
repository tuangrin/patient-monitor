'use client';

import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useEffect, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '@/lib/firebase';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

import { checkAuth } from './action.js';
import { useRouter } from 'next/navigation';

export default function page() {
  const router = useRouter();
  const colorMap = {
    green: 'bg-green-100',
    rose: 'bg-rose-100',
    yellow: 'bg-yellow-100',
  };

  const colorTextMap = {
    green: 'text-green-800',
    rose: 'text-rose-800',
    yellow: 'text-yellow-800',
  };

  const colorValueMap = {
    green: 'text-green-700',
    rose: 'text-rose-700',
    yellow: 'text-yellow-700',
  };

  const [card, setCard] = useState([
    {
      label: 'Submitted',
      key: 'submitted',
      value: 0,
      color: 'green',
    },
    {
      label: 'Filing',
      key: 'filling',
      value: 0,
      color: 'yellow',
    },
    {
      label: 'Inactive',
      key: 'inactive',
      value: 0,
      color: 'rose',
    },
  ]);

  const columns = [
    { key: 'name', label: 'Patient Name', className: '' },
    { key: 'age', label: 'Age', className: '' },
    { key: 'gender', label: 'Gender', className: '' },
    { key: 'phone', label: 'Phone Number', className: '' },
    { key: 'email', label: 'Email', className: '' },
    { key: 'submittedAt', label: 'Submitted At', className: '' },
    { key: 'action', label: 'Action', className: 'w-10' },
  ];

  const [rows, setRows] = useState([]);

  const getFullName = (row) => {
    return [row.firstName, row.middleName, row.lastName].filter(Boolean).join(' ');
  };

  const calculateAge = (dob) => {
    if (!dob) return '-';

    const today = new Date();
    const birthDate = new Date(dob);

    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();

    if (today.getDate() < birthDate.getDate()) {
      months--;
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    return `${years} years ${months} months`;
  };

  const onLogout = () => {
    document.cookie = 'token=; Max-Age=0; path=/';
    router.push('/login');
  };

  const isToday = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();

    return (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    );
  };

  useEffect(() => {
    const check = async () => {
      const isTokenExp = await checkAuth();

      if (!isTokenExp) {
        router.push('/login');
      }
    };

    check();

    const sessionsRef = ref(db, 'sessions');

    const unsubscribe = onValue(sessionsRef, (snapshot) => {
      const data = snapshot.val() ?? {};
      const allSessions = Object.entries(data).map(([id, value]) => ({
        id,
        ...(value || {}),
      }));

      const counts = {
        submitted: 0,
        filling: 0,
        inactive: 0,
      };

      //   console.log('allSessions :>> ', allSessions);
      allSessions.forEach((session) => {
        const timestamp = session.status === 'submitted' ? session.submittedAt : session.lastActive;

        if (!timestamp) return;

        if (isToday(timestamp)) {
          if (counts[session.status] !== undefined) {
            counts[session.status]++;
          }
        }
      });

      setCard((prev) =>
        prev.map((item) => ({
          ...item,
          value: counts[item.key] || 0,
        })),
      );

      const submittedRows = allSessions.filter((session) => session.status === 'submitted');

      setRows(submittedRows);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className='bg-slate-200 h-screen flex justify-center items-center'>
      <div className='bg-white shadow-md w-4/5 h-[800px] lg:h-[720px] 2xl:h-[800px] rounded-lg p-4'>
        <div className='flex justify-between'>
          <h2 className='text-lg lg:text-xl font-bold'>Patient Monitor</h2>
          <div>
            <Button onClick={onLogout} className='bg-rose-400 hover:bg-rose-500 cursor-pointer'>
              Sign Out
            </Button>
          </div>
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-3 gap-3 mt-3'>
          {card.map((e, index) => {
            return (
              <div key={index} className={`${colorMap[e.color]} rounded-lg p-4 flex justify-between items-center`}>
                <p className={`${colorTextMap[e.color]} text-base font-bold lg:text-lg`}>{e.label}</p>
                <p className={`${colorValueMap[e.color]} text-2xl lg:text-4xl`}>{e.value}</p>
              </div>
            );
          })}
        </div>

        <div className='mt-4'>
          <p className='font-bold'>Patient in Queue</p>
          <div className='max-h-[600px] lg:max-h-[500px] 2xl:max-h-[600px] overflow-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  {columns.map((col) => (
                    <TableHead key={col.key} className={col.className}>
                      {col.label}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className='font-medium'>{getFullName(row)}</TableCell>
                    <TableCell>{calculateAge(row.dateOfBirth)}</TableCell>
                    <TableCell>{row.gender}</TableCell>
                    <TableCell>{row.phone}</TableCell>
                    <TableCell>{row.email}</TableCell>
                    <TableCell>{row.submittedAt ? new Date(row.submittedAt).toLocaleString('en-GB') : '-'}</TableCell>
                    <TableCell className='text-right'>
                      <Dialog>
                        <DialogTrigger asChild>
                          <button className='text-sky-600 cursor-pointer'>View</button>
                        </DialogTrigger>
                        <DialogContent className='sm:max-w-sm'>
                          <DialogHeader>
                            <DialogTitle>Patient Detail</DialogTitle>
                            <DialogDescription asChild>
                              <div className='text-sm text-black'>
                                <hr className='mb-2' />
                                <div>
                                  <span className='font-bold'>Name:</span> {row.firstName} {row.middleName}{' '}
                                  {row.lastName}
                                </div>
                                <div className='capitalize'>
                                  <span className='font-bold'>Gender:</span> {row.gender}
                                </div>
                                <div className='capitalize'>
                                  <span className='font-bold'>Age:</span> {calculateAge(row.dateOfBirth)}
                                </div>
                                <div>
                                  <span className='font-bold'>Date of Birth:</span>{' '}
                                  {row.dateOfBirth
                                    ? (() => {
                                        const [year, month, day] = row.dateOfBirth.split('-');
                                        return `${day}/${month}/${year}`;
                                      })()
                                    : '-'}
                                </div>
                                <div>
                                  <span className='font-bold'>Phone:</span> {row.phone}
                                </div>
                                <div>
                                  <span className='font-bold'>Email:</span> {row.email}
                                </div>
                                <div>
                                  <span className='font-bold'>Address:</span> {row.address}
                                </div>
                                <div className='capitalize'>
                                  <span className='font-bold'>Preferred Language:</span> {row.preferredLanguage}
                                </div>
                                <div className='capitalize'>
                                  <span className='font-bold'>Nationality:</span> {row.nationality}
                                </div>
                                <div>
                                  <span className='font-bold'>Emergency Contact :</span> {row.emergencyContact ?? '-'}
                                </div>
                                <div className='capitalize'>
                                  <span className='font-bold'>Religion :</span> {row.religion ?? '-'}
                                </div>
                                <div>
                                  <span className='font-bold mr-1'>Submitted At :</span>
                                  {row.submittedAt ? new Date(row.submittedAt).toLocaleString('en-GB') : '-'}
                                </div>
                              </div>
                            </DialogDescription>
                          </DialogHeader>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}
