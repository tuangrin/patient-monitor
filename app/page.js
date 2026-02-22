'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerValidate } from '@/lib/validation';
import { Controller } from 'react-hook-form';
import { useEffect, useRef, useState } from 'react';
import { ref, update, onDisconnect } from 'firebase/database';
import { db } from '@/lib/firebase';
import { toast } from 'sonner';

export default function page() {
  const createNewSessionId = () => crypto.randomUUID();
  const [sessionId, setSessionId] = useState(createNewSessionId());
  const userRef = ref(db, `sessions/${sessionId}`);
  const form = useForm({
    resolver: zodResolver(registerValidate),
    defaultValues: {
      gender: '',
    },
  });

  const hasStartedFilling = useRef(false);

  const onSubmit = async (data) => {
    const currentRef = ref(db, `sessions/${sessionId}`);

    await onDisconnect(currentRef).cancel();

    await update(currentRef, {
      ...data,
      status: 'submitted',
      submittedAt: Date.now(),
    });

    form.reset();
    hasStartedFilling.current = false;
    toast('Register Success!');
    setSessionId(createNewSessionId());
  };

  const onError = (errors) => {
    console.log('ERROR:', errors);
  };

  const errors = form.formState.errors;

  useEffect(() => {
    const currentRef = ref(db, `sessions/${sessionId}`);

    const subscription = form.watch((values) => {
      const hasAnyValue = Object.values(values).some((val) => val !== undefined && val !== null && val !== '');

      if (hasAnyValue && !hasStartedFilling.current) {
        hasStartedFilling.current = true;

        const disconnect = onDisconnect(currentRef);
        disconnect.update({
          status: 'inactive',
        });

        update(currentRef, {
          status: 'filling',
          lastActive: Date.now(),
        });
      }
    });

    return () => subscription.unsubscribe();
  }, [sessionId]);

  return (
    <div className='bg-slate-200 min-h-screen flex justify-center items-center'>
      <form
        onSubmit={form.handleSubmit(onSubmit, onError)}
        className='bg-white shadow-md m-10 lg:m-0 w-[500px] lg:w-[600px] h-[1000px] lg:h-[700px] max-h-[1000px] rounded-lg p-4 flex flex-col justify-between'
      >
        <h2 className='text-xl font-medium text-center'>Patient Registration</h2>
        <div className='grid grid-cols-1 gap-3 px-4'>
          <div className='grid grid-cols-1 lg:grid-cols-3 gap-2'>
            <div className='col-span-1'>
              <label className='text-sm lg:text-base'>
                First Name<small className='text-red-600'>*</small>
              </label>
              <Input {...form.register('firstName')} />
              <p className='text-red-600 text-sm'>{errors.firstName?.message}</p>
            </div>
            <div className='col-span-1'>
              <label className='text-sm lg:text-base'>Middle Name (optional)</label>
              <Input {...form.register('middleName')} />
            </div>
            <div className='col-span-1'>
              <label className='text-sm lg:text-base'>
                Last Name <small className='text-red-600'>*</small>
              </label>
              <Input {...form.register('lastName')} />
              <p className='text-red-600 text-sm'>{errors.lastName?.message}</p>
            </div>
          </div>

          <div className='grid grid-cols-1 lg:grid-cols-2 gap-2'>
            <div className='col-span-1'>
              <label className='text-sm lg:text-base'>
                Date of Birth<small className='text-red-600'>*</small>
              </label>
              <Input className='w-full' type='date' {...form.register('dateOfBirth')} />
              <p className='text-red-600 text-sm'>{errors.dateOfBirth?.message}</p>
            </div>

            <div className='col-span-1'>
              <label className='text-sm lg:text-base'>
                Gender<small className='text-red-600'>*</small>
              </label>
              <Controller
                control={form.control}
                name='gender'
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value ?? ''}>
                    <SelectTrigger>
                      <SelectValue placeholder='Gender' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value='male'>Male</SelectItem>
                        <SelectItem value='female'>Female</SelectItem>
                        <SelectItem value='other'>Other</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
              <p className='text-red-600 text-sm'>{errors.gender?.message}</p>
            </div>
          </div>

          <div className='grid grid-cols-1 lg:grid-cols-2 gap-2'>
            <div className='col-span-1'>
              <label className='text-sm lg:text-base'>
                Phone Number<small className='text-red-600'>*</small>
              </label>
              <Input
                type='number'
                onInput={(e) => {
                  e.target.value = e.target.value.replace(/[^0-9]/g, '');
                }}
                {...form.register('phone')}
              />
              <p className='text-red-600 text-sm'>{errors.phone?.message}</p>
            </div>
            <div className='col-span-1'>
              <label className='text-sm lg:text-base'>
                Email<small className='text-red-600'>*</small>
              </label>
              <Input type='email' {...form.register('email')} />
              <p className='text-red-600 text-sm'>{errors.email?.message}</p>
            </div>
          </div>

          <div className='col-span-1'>
            <label className='text-sm lg:text-base'>
              Address<small className='text-red-600'>*</small>
            </label>
            <Input {...form.register('address')} />
            <p className='text-red-600 text-sm'>{errors.address?.message}</p>
          </div>

          <div className='grid grid-cols-1 lg:grid-cols-2 gap-2'>
            <div className='col-span-1'>
              <label className='text-sm lg:text-base'>
                Preferred Language<small className='text-red-600'>*</small>
              </label>
              <Input {...form.register('preferredLanguage')} />
              <p className='text-red-600 text-sm'>{errors.preferredLanguage?.message}</p>
            </div>
            <div className='col-span-1'>
              <label className='text-sm lg:text-base'>
                Nationality<small className='text-red-600'>*</small>
              </label>
              <Input {...form.register('nationality')} />
              <p className='text-red-600 text-sm'>{errors.nationality?.message}</p>
            </div>
          </div>

          <div>
            <div className='col-span-1'>
              <label className='text-sm lg:text-base'>
                Emergency Contact <small>(optional: name and relationship)</small>
              </label>
              <Input />
            </div>
          </div>

          <div>
            <div className='col-span-1'>
              <label className='text-sm lg:text-base'>Religion (optional)</label>
              <Input />
            </div>
          </div>
        </div>

        <div className='flex justify-center mb-3'>
          <Button type='submit' className='cursor-pointer w-24'>
            Submit
          </Button>
        </div>
      </form>
    </div>
  );
}
