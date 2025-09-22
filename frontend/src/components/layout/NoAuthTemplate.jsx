import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import { UtilsService } from '../../services';

export default function NoAuthTemplate({children}) {
 const navigate = useNavigate();

  useEffect(()=>{

    let user= UtilsService.getParsedLocalStorage('user');
    if(user){
      navigate(`/sales`);
    }

  },[navigate]);

  return (
    <>
      {children}
    </>
  )
}
