import React, { useEffect } from 'react';
import { router } from 'expo-router';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export default function IndexScreen() {
  useEffect(() => {
    // Simulate checking authentication status
    const checkAuth = async () => {
      // For demo purposes, always redirect to onboarding
      // In a real app, you would check if user is authenticated
      setTimeout(() => {
        router.replace('/onboarding');
      }, 1000);
    };

    checkAuth();
  }, []);

  return <LoadingSpinner text="Loading EduManage..." />;
}