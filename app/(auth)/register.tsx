import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { 
  User, 
  Mail, 
  Lock, 
  MapPin, 
  Phone, 
  Droplets, 
  ChevronRight,
  ArrowLeft 
} from 'lucide-react-native';
import { registerUser } from '../../services/firebaseService';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  state: string;
  city: string;
  pinCode: string;
  mobile: string;
  bloodGroup: string;
  op: string;
}

export default function RegisterScreen() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    state: '',
    city: '',
    pinCode: '',
    mobile: '',
    bloodGroup: '',
    op: '',
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const updateFormData = (key: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const validateStep1 = () => {
    const { firstName, lastName, email, password } = formData;
    if (!firstName || !lastName || !email || !password) {
      Alert.alert('Error', 'Please fill in all required fields');
      return false;
    }
    if (!email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return false;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    const { state, city, pinCode } = formData;
    if (!state || !city || !pinCode) {
      Alert.alert('Error', 'Please fill in all location details');
      return false;
    }
    if (pinCode.length !== 6) {
      Alert.alert('Error', 'Please enter a valid 6-digit pin code');
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    const { mobile, bloodGroup } = formData;
    if (!mobile || !bloodGroup) {
      Alert.alert('Error', 'Please fill in mobile number and blood group');
      return false;
    }
    if (mobile.length !== 10) {
      Alert.alert('Error', 'Please enter a valid 10-digit mobile number');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
    } else if (currentStep === 2 && validateStep2()) {
      setCurrentStep(3);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep3()) return;

    setLoading(true);
    
    try {
      const userData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        state: formData.state,
        city: formData.city,
        pinCode: formData.pinCode,
        mobile: formData.mobile,
        bloodGroup: formData.bloodGroup,
        op: formData.op,
        joinedDate: new Date().toISOString().split('T')[0],
        totalDonations: 0,
        lastDonated: 'Never',
        isAvailable: true,
      };
      
      const result = await registerUser(formData.email, formData.password, userData);
      
      setLoading(false);
      
      if (result.success) {
        // Store user data globally for immediate access
        global.userData = result.user;
        
        Alert.alert(
          'Success',
          'Account created successfully! You can now login.',
          [
            {
              text: 'OK',
              onPress: () => router.replace('/(auth)/login'),
            },
          ]
        );
      } else {
        if (result.code === 'auth/email-already-in-use') {
          Alert.alert(
            'Email Already Registered',
            'This email address is already registered. Please use a different email or login with your existing account.',
            [
              {
                text: 'Login Instead',
                onPress: () => router.replace('/(auth)/login'),
              },
              {
                text: 'Try Different Email',
                style: 'cancel',
              },
            ]
          );
        } else {
          Alert.alert('Registration Failed', result.error || 'Failed to create account. Please try again.');
        }
      }
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    }
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Personal Details</Text>
      <Text style={styles.stepSubtitle}>Step 1 of 3</Text>

      <View style={styles.inputContainer}>
        <User size={20} color="#6B7280" style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="First Name"
          placeholderTextColor="#9CA3AF"
          value={formData.firstName}
          onChangeText={(text) => updateFormData('firstName', text)}
        />
      </View>

      <View style={styles.inputContainer}>
        <User size={20} color="#6B7280" style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="Last Name"
          placeholderTextColor="#9CA3AF"
          value={formData.lastName}
          onChangeText={(text) => updateFormData('lastName', text)}
        />
      </View>

      <View style={styles.inputContainer}>
        <Mail size={20} color="#6B7280" style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="Email Address"
          placeholderTextColor="#9CA3AF"
          value={formData.email}
          onChangeText={(text) => updateFormData('email', text)}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.inputContainer}>
        <Lock size={20} color="#6B7280" style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#9CA3AF"
          value={formData.password}
          onChangeText={(text) => updateFormData('password', text)}
          secureTextEntry
        />
      </View>

      <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
        <Text style={styles.nextButtonText}>Next</Text>
        <ChevronRight size={20} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Location Details</Text>
      <Text style={styles.stepSubtitle}>Step 2 of 3</Text>

      <View style={styles.inputContainer}>
        <MapPin size={20} color="#6B7280" style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="State"
          placeholderTextColor="#9CA3AF"
          value={formData.state}
          onChangeText={(text) => updateFormData('state', text)}
        />
      </View>

      <View style={styles.inputContainer}>
        <MapPin size={20} color="#6B7280" style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="City"
          placeholderTextColor="#9CA3AF"
          value={formData.city}
          onChangeText={(text) => updateFormData('city', text)}
        />
      </View>

      <View style={styles.inputContainer}>
        <MapPin size={20} color="#6B7280" style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="Pin Code"
          placeholderTextColor="#9CA3AF"
          value={formData.pinCode}
          onChangeText={(text) => updateFormData('pinCode', text)}
          keyboardType="numeric"
          maxLength={6}
        />
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <ArrowLeft size={20} color="#DC2626" />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextButtonText}>Next</Text>
          <ChevronRight size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Contact & Medical Info</Text>
      <Text style={styles.stepSubtitle}>Step 3 of 3</Text>

      <View style={styles.inputContainer}>
        <Phone size={20} color="#6B7280" style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="Mobile Number"
          placeholderTextColor="#9CA3AF"
          value={formData.mobile}
          onChangeText={(text) => updateFormData('mobile', text)}
          keyboardType="phone-pad"
          maxLength={10}
        />
      </View>

      <View style={styles.inputContainer}>
        <Droplets size={20} color="#6B7280" style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="Blood Group (e.g., A+, B-, O+)"
          placeholderTextColor="#9CA3AF"
          value={formData.bloodGroup}
          onChangeText={(text) => updateFormData('bloodGroup', text)}
        />
      </View>

      <View style={styles.bloodGroupContainer}>
        <Text style={styles.bloodGroupLabel}>Select Blood Group:</Text>
        <View style={styles.bloodGroupGrid}>
          {bloodGroups.map((group) => (
            <TouchableOpacity
              key={group}
              style={[
                styles.bloodGroupButton,
                formData.bloodGroup === group && styles.bloodGroupButtonSelected
              ]}
              onPress={() => updateFormData('bloodGroup', group)}
            >
              <Text style={[
                styles.bloodGroupButtonText,
                formData.bloodGroup === group && styles.bloodGroupButtonTextSelected
              ]}>
                {group}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Additional Info (Optional)"
          placeholderTextColor="#9CA3AF"
          value={formData.op}
          onChangeText={(text) => updateFormData('op', text)}
          multiline
          numberOfLines={3}
        />
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <ArrowLeft size={20} color="#DC2626" />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? 'Creating Account...' : 'Submit'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressStep, currentStep >= 1 && styles.progressStepActive]} />
            <View style={[styles.progressStep, currentStep >= 2 && styles.progressStepActive]} />
            <View style={[styles.progressStep, currentStep >= 3 && styles.progressStepActive]} />
          </View>
        </View>

        <View style={styles.formContainer}>
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#DC2626',
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 24,
  },
  progressBar: {
    flexDirection: 'row',
    gap: 8,
  },
  progressStep: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
  },
  progressStepActive: {
    backgroundColor: '#FFFFFF',
  },
  formContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 20,
  },
  stepContainer: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 32,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 4,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
    paddingVertical: 16,
  },
  bloodGroupContainer: {
    marginBottom: 20,
  },
  bloodGroupLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  bloodGroupGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  bloodGroupButton: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minWidth: 60,
    alignItems: 'center',
  },
  bloodGroupButtonSelected: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  bloodGroupButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  bloodGroupButtonTextSelected: {
    color: '#FFFFFF',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#DC2626',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flex: 0.45,
    justifyContent: 'center',
  },
  backButtonText: {
    color: '#DC2626',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 4,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DC2626',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flex: 0.45,
    justifyContent: 'center',
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 4,
  },
  submitButton: {
    backgroundColor: '#059669',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flex: 0.45,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});