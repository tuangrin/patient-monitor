'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginValidate } from '@/lib/validation';
import { toast } from 'sonner';
import { onLogin } from './action.js';
import { useRouter } from 'next/navigation';

export default function page() {
  const router = useRouter();
  const form = useForm({
    resolver: zodResolver(loginValidate),
  });

  const errors = form.formState.errors;

  const onSubmit = async (data) => {
    console.log('Form Data:', data);
    if (data.email == 'agnos-test@demo.com' && data.password == 'r?$V17n>p5r}') {
      const response = await onLogin(data);
      console.log('response :>> ', response);
      router.push('/monitor');
      //   form.reset();
    } else {
      toast.error('Login Failed', {
        description: 'Email or password is incorrect!',
      });
    }
  };

  return (
    <div className='bg-slate-200 h-screen flex justify-center items-center'>
      <form
        onSubmit={form.handleSubmit(onSubmit, (errors) => console.log('VALIDATION ERROR:', errors))}
        className='bg-white shadow-md w-[400px] h-[500px] max-h-[1000px] rounded-lg px-4 py-5 flex flex-col items-center gap-y-10'
      >
        <h2 className='text-base lg:text-2xl font-medium'>Sign In to Monitor</h2>

        <div className='w-full flex flex-col gap-y-3 mt-3'>
          <div className=''>
            <label className='text-sm lg:text-base'>
              Email<small className='text-red-600'>*</small>
            </label>
            <Input type='email' {...form.register('email')} />
            <p className='text-red-600 text-sm mt-1'>{errors.email?.message}</p>
          </div>
          <div className=''>
            <div>
              <label className='text-sm lg:text-base'>
                Password<small className='text-red-600'>*</small>
              </label>
              <Input type='password' {...form.register('password')} />
              <p className='text-red-600 text-sm mt-1'>{errors.password?.message}</p>
            </div>
            <p className='text-xs mt-3 text-end cursor-pointer text-slate-500 hover:text-slate-600'>Forget Password?</p>
          </div>
        </div>

        <Button type='submit' className='cursor-pointer bg-blue-900 hover:bg-blue-800 !text-xs lg:!text-sm'>
          Sign In
        </Button>
      </form>
    </div>
  );
}
