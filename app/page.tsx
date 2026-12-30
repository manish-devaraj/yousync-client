'use client';
import { TextGenerateEffect } from '@/components/ui/text-generate';
import { useFirebase } from '@/lib/firebase.action';
import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';

function Landingpage() {
  const { user } = useFirebase();
  const router = useRouter();

  // useEffect(() => {
  //     if (user) {
  //       const userName = user?.displayName.replace(/\s+/g, '-');
  //       router.push(`/${userName}`); 
  //     }
  // }, [user, router]);

  return (
    <>
    <section>

    <div
    className=' flex flex-col justify-center'
    style={{
      backgroundImage: "url('/hero2.jpg')",
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      height: '90vh',
      width: '100%',
    }}
  >



      <TextGenerateEffect className='text-7xl text-slate-500 mb-32' words={"Youtuber & Editor Collaboration Platform"} />

      
  </div>
    </section>

    </>

  );
}

export default Landingpage;
