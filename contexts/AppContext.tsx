import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import { 
  getDonors, 
  getBloodRequests, 
  createBloodRequest as createFirebaseBloodRequest,
  initializeDefaultData 
} from '../services/firebaseService';

interface Donor {
  id: string;
  name: string;
  bloodGroup: string;
  location: string;
  city: string;
  phone: string;
  lastDonated: string;
  availability: 'Available' | 'Not Available' | 'Recently Donated';
  distance: string;
  rating: number;
  totalDonations: number;
}

interface BloodRequest {
  id: string;
  patientName: string;
  bloodGroup: string;
  location: string;
  city: string;
  contactPhone: string;
  urgency: 'Low' | 'Medium' | 'High';
  requestedDate: string;
  hospitalName: string;
  unitsNeeded: number;
  contactPerson: string;
  additionalInfo?: string;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  details: string;
  progress: number;
  total: number;
  unlocked: boolean;
}

interface AppContextType {
  donors: Donor[];
  bloodRequests: BloodRequest[];
  achievements: Achievement[];
  isAuthenticated: boolean;
  loading: boolean;
  addBloodRequest: (request: Omit<BloodRequest, 'id'>) => void;
  getBloodRequests: () => Promise<any>;
  getActiveRequestsCount: () => number;
  getAvailableDonorsCount: () => number;
  getUrgentCasesCount: () => number;
  getUrgentCases: () => BloodRequest[];
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [donors, setDonors] = useState<Donor[]>([]);
  const [bloodRequests, setBloodRequests] = useState<BloodRequest[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Monitor authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user);
      if (!user) {
        // Clear data when user logs out
        setDonors([]);
        setBloodRequests([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Load data only when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const loadData = async () => {
        try {
          console.log('Loading data for authenticated user...');
          
          // Initialize default data if needed
          await initializeDefaultData();
          
          // Load donors
          const donorsResult = await getDonors();
          if (donorsResult.success) {
            // Add distance field for existing donors
            const donorsWithDistance = donorsResult.donors.map(donor => ({
              ...donor,
              distance: `${(Math.random() * 5 + 1).toFixed(1)} km`
            }));
            setDonors(donorsWithDistance);
            console.log(`Loaded ${donorsWithDistance.length} donors`);
          } else {
            console.error('Failed to load donors:', donorsResult.error);
          }
          
          // Load blood requests
          const requestsResult = await getBloodRequests();
          if (requestsResult.success) {
            setBloodRequests(requestsResult.requests);
            console.log(`Loaded ${requestsResult.requests.length} blood requests`);
          } else {
            console.error('Failed to load blood requests:', requestsResult.error);
          }
        } catch (error) {
          console.error('Error loading data:', error);
        }
      };
      
      loadData();
    }
  }, [isAuthenticated]);

  const [achievements] = useState<Achievement[]>([
    {
      id: '1',
      title: 'Life Saver',
      description: 'Donated blood 5+ times',
      icon: 'heart',
      details: 'You have saved multiple lives through your generous blood donations. Each donation can help up to 3 patients in need. Your commitment to helping others is truly admirable.',
      progress: 5,
      total: 5,
      unlocked: true,
    },
    {
      id: '2',
      title: 'Local Hero',
      description: 'Top donor in your area',
      icon: 'map-pin',
      details: 'You are recognized as one of the most active blood donors in your local community. Your regular donations have made a significant impact on local healthcare.',
      progress: 1,
      total: 1,
      unlocked: true,
    },
    {
      id: '3',
      title: 'Quick Responder',
      description: 'Responded to emergency requests',
      icon: 'clock',
      details: 'You have quickly responded to urgent blood requests, helping save lives in critical situations. Your prompt action during emergencies is invaluable.',
      progress: 3,
      total: 5,
      unlocked: false,
    },
    {
      id: '4',
      title: 'Community Champion',
      description: 'Helped organize blood drives',
      icon: 'users',
      details: 'You have actively participated in organizing community blood donation drives, encouraging others to donate and increasing blood availability.',
      progress: 2,
      total: 3,
      unlocked: false,
    },
    {
      id: '5',
      title: 'Regular Donor',
      description: 'Donated consistently for 1 year',
      icon: 'calendar',
      details: 'You have maintained a consistent donation schedule for over a year, showing remarkable dedication to helping those in need.',
      progress: 8,
      total: 12,
      unlocked: false,
    },
    {
      id: '6',
      title: 'Blood Bank Ambassador',
      description: 'Referred 10+ new donors',
      icon: 'share-2',
      details: 'You have successfully referred multiple new donors to the blood bank, expanding our donor community and increasing blood availability.',
      progress: 7,
      total: 10,
      unlocked: false,
    },
  ]);

  const addBloodRequest = async (request: Omit<BloodRequest, 'id'>) => {
    try {
      console.log('Adding blood request:', request);
      
      const currentUser = global.userData;
      if (!currentUser) {
        throw new Error('User not logged in');
      }
      
      const requestData = {
        patientName: request.patientName,
        hospitalName: request.hospitalName,
        bloodGroup: request.bloodGroup,
        unitsNeeded: request.unitsNeeded,
        urgency: request.urgency,
        contactPerson: request.contactPerson,
        contactPhone: request.contactPhone,
        additionalInfo: request.additionalInfo || '',
        location: `${request.hospitalName}, ${currentUser.city}`,
        city: currentUser.city,
        requestedDate: new Date().toISOString().split('T')[0],
      };
      
      console.log('Sending request data to Firebase:', requestData);
      const result = await createFirebaseBloodRequest(requestData, currentUser.uid);
      
      if (result.success) {
        console.log('Blood request created successfully, refreshing data...');
        // Refresh blood requests
        const requestsResult = await getBloodRequests();
        if (requestsResult.success) {
          setBloodRequests(requestsResult.requests);
          console.log(`Updated blood requests list: ${requestsResult.requests.length} requests`);
        } else {
          console.error('Failed to refresh blood requests:', requestsResult.error);
        }
        return { success: true };
      } else {
        console.error('Failed to create blood request:', result.error);
        return { success: false, error: result.error };
      }
    } catch (error: any) {
      console.error('Error adding blood request:', error);
      return { success: false, error: error.message };
    }
  };

  const getActiveRequestsCount = () => bloodRequests.length;
  const getAvailableDonorsCount = () => donors.filter(d => d.availability === 'Available').length;
  const getUrgentCasesCount = () => bloodRequests.filter(r => r.urgency === 'High').length;
  const getUrgentCases = () => bloodRequests.filter(r => r.urgency === 'High');

  const refreshBloodRequests = async () => {
    try {
      const requestsResult = await getBloodRequests();
      if (requestsResult.success) {
        setBloodRequests(requestsResult.requests);
      }
    } catch (error) {
      console.error('Error refreshing blood requests:', error);
    }
  };

  return (
    <AppContext.Provider value={{
      donors,
      bloodRequests,
      achievements,
      isAuthenticated,
      loading,
      addBloodRequest,
      getBloodRequests,
      getActiveRequestsCount,
      getAvailableDonorsCount,
      getUrgentCasesCount,
      getUrgentCases,
      refreshBloodRequests,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};