import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut,
  User
} from 'firebase/auth';
import { 
  collection, 
  addDoc, 
  doc, 
  setDoc, 
  getDocs, 
  query, 
  where,
  orderBy,
  updateDoc,
  deleteDoc,
  getDoc
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';

// Types
export interface UserData {
  uid: string;
  firstName: string;
  lastName: string;
  email: string;
  state: string;
  city: string;
  pinCode: string;
  mobile: string;
  bloodGroup: string;
  op?: string;
  joinedDate: string;
  totalDonations: number;
  lastDonated: string;
  isAvailable: boolean;
}

export interface BloodRequest {
  id?: string;
  patientName: string;
  hospitalName: string;
  bloodGroup: string;
  unitsNeeded: number;
  urgency: 'Low' | 'Medium' | 'High';
  contactPerson: string;
  contactPhone: string;
  additionalInfo?: string;
  location: string;
  city: string;
  requestedDate: string;
  createdAt: string;
  createdBy: string;
  status: 'active' | 'fulfilled' | 'cancelled';
}

export interface Donor {
  id?: string;
  uid: string;
  name: string;
  bloodGroup: string;
  location: string;
  city: string;
  phone: string;
  lastDonated: string;
  availability: 'Available' | 'Not Available' | 'Recently Donated';
  distance?: string;
  rating: number;
  totalDonations: number;
  isActive: boolean;
}

// Authentication Services
export const registerUser = async (email: string, password: string, userData: Omit<UserData, 'uid'>) => {
  try {
    // Create user in Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Store user data in Firestore
    const userDataWithUid: UserData = {
      ...userData,
      uid: user.uid,
    };

    await setDoc(doc(db, 'users', user.uid), userDataWithUid);

    // Also create donor profile
    const donorData: Omit<Donor, 'id'> = {
      uid: user.uid,
      name: `${userData.firstName} ${userData.lastName}`,
      bloodGroup: userData.bloodGroup,
      location: `${userData.city}, ${userData.state}`,
      city: userData.city,
      phone: userData.mobile,
      lastDonated: userData.lastDonated,
      availability: userData.isAvailable ? 'Available' : 'Not Available',
      rating: 5.0,
      totalDonations: userData.totalDonations,
      isActive: true,
    };

    await addDoc(collection(db, 'donors'), donorData);

    return { success: true, user: userDataWithUid };
  } catch (error: any) {
    console.error('Registration error:', error);
    return { success: false, error: error.message, code: error.code };
  }
};

export const loginUser = async (email: string, password: string) => {
  try {
    console.log('Firebase service: Attempting to sign in user with email:', email);
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    console.log('Firebase service: User signed in successfully, UID:', user.uid);

    // Get user data from Firestore
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    if (userDoc.exists()) {
      const userData = userDoc.data() as UserData;
      console.log('Firebase service: User data retrieved successfully');
      return { success: true, user: userData };
    } else {
      console.log('Firebase service: User data not found in Firestore');
      return { success: false, error: 'User data not found', code: 'user-data-not-found' };
    }
  } catch (error: any) {
    console.error('Firebase service: Login error caught');
    
    // Ensure we're properly handling Firebase auth errors
    if (error.code) {
      return { success: false, error: 'Login failed', code: error.code };
    } else {
      return { success: false, error: 'Login failed', code: 'unknown-error' };
    }
  }
};

export const logoutUser = async () => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error: any) {
    console.error('Logout error:', error);
    return { success: false, error: error.message };
  }
};

// User Data Services
export const updateUserProfile = async (uid: string, userData: Partial<UserData>) => {
  try {
    await updateDoc(doc(db, 'users', uid), userData);
    
    // Also update donor profile if exists
    const donorsQuery = query(collection(db, 'donors'), where('uid', '==', uid));
    const donorsSnapshot = await getDocs(donorsQuery);
    
    if (!donorsSnapshot.empty) {
      const donorDoc = donorsSnapshot.docs[0];
      const donorUpdateData: Partial<Donor> = {};
      
      if (userData.firstName || userData.lastName) {
        donorUpdateData.name = `${userData.firstName || ''} ${userData.lastName || ''}`.trim();
      }
      if (userData.bloodGroup) donorUpdateData.bloodGroup = userData.bloodGroup;
      if (userData.city || userData.state) {
        donorUpdateData.location = `${userData.city || ''}, ${userData.state || ''}`.trim();
        donorUpdateData.city = userData.city || '';
      }
      if (userData.mobile) donorUpdateData.phone = userData.mobile;
      if (userData.isAvailable !== undefined) {
        donorUpdateData.availability = userData.isAvailable ? 'Available' : 'Not Available';
      }
      
      await updateDoc(doc(db, 'donors', donorDoc.id), donorUpdateData);
    }
    
    return { success: true };
  } catch (error: any) {
    console.error('Update profile error:', error);
    return { success: false, error: error.message };
  }
};

// Blood Request Services
export const createBloodRequest = async (requestData: Omit<BloodRequest, 'id' | 'createdAt' | 'createdBy' | 'status'>, createdBy: string) => {
  try {
    const bloodRequest: Omit<BloodRequest, 'id'> = {
      ...requestData,
      createdAt: new Date().toISOString(),
      createdBy,
      status: 'active',
    };

    const docRef = await addDoc(collection(db, 'bloodRequests'), bloodRequest);
    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.error('Create blood request error:', error);
    return { success: false, error: error.message };
  }
};

export const getBloodRequests = async () => {
  try {
    // Simplified query to avoid composite index requirement
    const querySnapshot = await getDocs(collection(db, 'bloodRequests'));
    
    const requests: BloodRequest[] = [];
    querySnapshot.forEach((doc) => {
      try {
        const requestData = { id: doc.id, ...doc.data() } as BloodRequest;
        // Filter active requests in JavaScript instead of Firestore
        if (requestData.status === 'active') {
          requests.push(requestData);
        }
      } catch (docError) {
        console.error('Error processing document:', doc.id, docError);
      }
    });
    
    // Sort by createdAt in JavaScript instead of Firestore
    const sortedRequests = requests.sort((a, b) => {
      try {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bTime - aTime;
      } catch (sortError) {
        console.error('Error sorting requests:', sortError);
        return 0;
      }
    });
    
    console.log(`Successfully loaded ${sortedRequests.length} blood requests`);
    return { success: true, requests: sortedRequests };
  } catch (error: any) {
    console.error('Get blood requests error:', error);
    return { success: false, error: error.message, requests: [] };
  }
};

export const updateBloodRequestStatus = async (requestId: string, status: 'active' | 'fulfilled' | 'cancelled') => {
  try {
    await updateDoc(doc(db, 'bloodRequests', requestId), { status });
    return { success: true };
  } catch (error: any) {
    console.error('Update blood request status error:', error);
    return { success: false, error: error.message };
  }
};

// Donor Services
export const getDonors = async () => {
  try {
    // Simplified query to avoid composite index requirement
    const querySnapshot = await getDocs(collection(db, 'donors'));
    
    const donors: Donor[] = [];
    querySnapshot.forEach((doc) => {
      const donorData = { id: doc.id, ...doc.data() } as Donor;
      // Filter active donors in JavaScript instead of Firestore
      if (donorData.isActive) {
        donors.push(donorData);
      }
    });
    
    // Sort by totalDonations in JavaScript instead of Firestore
    const sortedDonors = donors.sort((a, b) => (b.totalDonations || 0) - (a.totalDonations || 0));
    
    return { success: true, donors: sortedDonors };
  } catch (error: any) {
    console.error('Get donors error:', error);
    return { success: false, error: error.message, donors: [] };
  }
};

export const updateDonorAvailability = async (uid: string, availability: 'Available' | 'Not Available' | 'Recently Donated') => {
  try {
    const donorsQuery = query(collection(db, 'donors'), where('uid', '==', uid));
    const donorsSnapshot = await getDocs(donorsQuery);
    
    if (!donorsSnapshot.empty) {
      const donorDoc = donorsSnapshot.docs[0];
      await updateDoc(doc(db, 'donors', donorDoc.id), { availability });
      return { success: true };
    } else {
      return { success: false, error: 'Donor not found' };
    }
  } catch (error: any) {
    console.error('Update donor availability error:', error);
    return { success: false, error: error.message };
  }
};

// Initialize default data (call this once to populate initial donors)
export const initializeDefaultData = async () => {
  try {
    // Check if donors collection is empty
    const donorsSnapshot = await getDocs(collection(db, 'donors'));
    
    if (donorsSnapshot.empty) {
      const defaultDonors: Omit<Donor, 'id'>[] = [
        {
          uid: 'default-1',
          name: 'Alex Johnson',
          bloodGroup: 'A+',
          location: 'Andheri, Mumbai',
          city: 'Mumbai',
          phone: '9876543210',
          lastDonated: '2023-10-15',
          availability: 'Available',
          rating: 4.8,
          totalDonations: 12,
          isActive: true,
        },
        {
          uid: 'default-2',
          name: 'Sarah Wilson',
          bloodGroup: 'O-',
          location: 'Connaught Place, Delhi',
          city: 'Delhi',
          phone: '9876543211',
          lastDonated: '2023-11-20',
          availability: 'Available',
          rating: 4.9,
          totalDonations: 8,
          isActive: true,
        },
        // Add more default donors as needed
      ];

      for (const donor of defaultDonors) {
        await addDoc(collection(db, 'donors'), donor);
      }
      
      console.log('Default donors initialized');
    }
    
    return { success: true };
  } catch (error: any) {
    console.error('Initialize default data error:', error);
    return { success: false, error: error.message };
  }
};