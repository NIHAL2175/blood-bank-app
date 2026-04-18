import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  SafeAreaView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { MapPin, Phone, Droplets, X, User, Calendar, CircleCheck as CheckCircle, ArrowLeft } from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useApp } from '@/contexts/AppContext';
import { useRouter } from 'expo-router';

export default function CreateRequestScreen() {
  const { colors, isDark } = useTheme();
  const { addBloodRequest, getUrgentCases } = useApp();
  const router = useRouter();
  
  const [newRequest, setNewRequest] = useState({
    patientName: '',
    hospitalName: '',
    bloodGroup: '',
    unitsNeeded: '',
    urgency: 'Medium' as 'Low' | 'Medium' | 'High',
    contactPerson: '',
    contactPhone: '',
    additionalInfo: '',
  });

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const urgencyLevels: ('Low' | 'Medium' | 'High')[] = ['Low', 'Medium', 'High'];

  const handleCreateRequest = () => {
    const { patientName, hospitalName, bloodGroup, unitsNeeded, contactPerson, contactPhone } = newRequest;
    
    if (!patientName || !hospitalName || !bloodGroup || !unitsNeeded || !contactPerson || !contactPhone) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const newBloodRequest: any = {
      patientName,
      bloodGroup,
      hospitalName,
      unitsNeeded: parseInt(unitsNeeded),
      urgency: newRequest.urgency,
      contactPerson,
      contactPhone,
      additionalInfo: newRequest.additionalInfo,
    };

    addBloodRequest(newBloodRequest).then((result) => {
      if (result?.success) {
        Alert.alert('Success', 'Blood request created successfully! We will notify nearby donors.');
        router.back();
      } else {
        Alert.alert('Error', result?.error || 'Failed to create blood request. Please try again.');
      }
    });
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'High':
        return colors.error;
      case 'Medium':
        return colors.warning;
      case 'Low':
        return colors.success;
      default:
        return colors.textSecondary;
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      backgroundColor: colors.primary,
      paddingTop: 50,
      paddingBottom: 20,
      paddingHorizontal: 20,
      flexDirection: 'row',
      alignItems: 'center',
    },
    backButton: {
      marginRight: 15,
    },
    headerContent: {
      flex: 1,
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#FFFFFF',
      marginBottom: 4,
    },
    headerSubtitle: {
      fontSize: 14,
      color: '#FEE2E2',
    },
    content: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 20,
    },
    createFormCard: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 20,
      marginBottom: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    createFormHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
      paddingBottom: 15,
      borderBottomWidth: 1,
    },
    createFormTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: colors.text,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 4,
      marginBottom: 16,
      borderWidth: 1,
      backgroundColor: colors.surface,
      borderColor: colors.border,
    },
    inputIcon: {
      marginRight: 12,
    },
    input: {
      flex: 1,
      fontSize: 16,
      paddingVertical: 16,
      color: colors.text,
    },
    bloodGroupSection: {
      marginBottom: 16,
    },
    bloodGroupLabel: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 12,
      color: colors.text,
    },
    bloodGroupGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    bloodGroupButton: {
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 16,
      paddingVertical: 12,
      minWidth: 60,
      alignItems: 'center',
    },
    bloodGroupButtonText: {
      fontSize: 14,
      fontWeight: '600',
    },
    urgencyContainer: {
      marginBottom: 16,
    },
    urgencyLabel: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 12,
      color: colors.text,
    },
    urgencyOptions: {
      flexDirection: 'row',
      gap: 12,
    },
    urgencyButton: {
      flex: 1,
      borderWidth: 2,
      borderRadius: 8,
      paddingVertical: 12,
      alignItems: 'center',
    },
    urgencyButtonText: {
      fontSize: 16,
      fontWeight: '600',
    },
    submitButton: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 12,
      paddingVertical: 16,
      justifyContent: 'center',
      gap: 8,
      marginTop: 8,
      backgroundColor: colors.success,
    },
    submitButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    infoCard: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 20,
    },
    infoTitle: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 12,
      color: colors.text,
    },
    infoText: {
      fontSize: 14,
      marginBottom: 4,
      color: colors.textSecondary,
    },
    urgentCasesSection: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
    },
    urgentTitle: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 12,
      color: colors.error,
    },
    urgentCase: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    urgentCaseInfo: {
      flex: 1,
    },
    urgentCaseName: {
      fontSize: 14,
      fontWeight: '600',
      marginBottom: 2,
      color: colors.text,
    },
    urgentCaseDetails: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    urgentBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
    },
    urgentBadgeText: {
      fontSize: 10,
      fontWeight: '600',
      color: '#FFFFFF',
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Create Blood Request</Text>
          <Text style={styles.headerSubtitle}>Request blood for patients in need</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.createFormCard}>
          <View style={[styles.createFormHeader, { borderBottomColor: colors.border }]}>
            <Text style={styles.createFormTitle}>Patient Information</Text>
          </View>
          
          <View style={styles.inputContainer}>
            <User size={20} color={colors.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Patient Name"
              placeholderTextColor={colors.textSecondary}
              value={newRequest.patientName}
              onChangeText={(text) => setNewRequest(prev => ({ ...prev, patientName: text }))}
            />
          </View>

          <View style={styles.inputContainer}>
            <MapPin size={20} color={colors.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Hospital Name"
              placeholderTextColor={colors.textSecondary}
              value={newRequest.hospitalName}
              onChangeText={(text) => setNewRequest(prev => ({ ...prev, hospitalName: text }))}
            />
          </View>

          <View style={styles.bloodGroupSection}>
            <Text style={styles.bloodGroupLabel}>Select Blood Group:</Text>
            <View style={styles.bloodGroupGrid}>
              {bloodGroups.map((group) => (
                <TouchableOpacity
                  key={group}
                  style={[
                    styles.bloodGroupButton,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                    newRequest.bloodGroup === group && { backgroundColor: colors.primary, borderColor: colors.primary }
                  ]}
                  onPress={() => setNewRequest(prev => ({ ...prev, bloodGroup: group }))}
                >
                  <Text style={[
                    styles.bloodGroupButtonText,
                    { color: colors.text },
                    newRequest.bloodGroup === group && { color: '#FFFFFF' }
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
              placeholder="Number of units needed"
              placeholderTextColor={colors.textSecondary}
              value={newRequest.unitsNeeded}
              onChangeText={(text) => setNewRequest(prev => ({ ...prev, unitsNeeded: text }))}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.urgencyContainer}>
            <Text style={styles.urgencyLabel}>Urgency Level:</Text>
            <View style={styles.urgencyOptions}>
              {urgencyLevels.map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.urgencyButton,
                    { borderColor: getUrgencyColor(level) },
                    newRequest.urgency === level && { backgroundColor: getUrgencyColor(level) }
                  ]}
                  onPress={() => setNewRequest(prev => ({ ...prev, urgency: level }))}
                >
                  <Text style={[
                    styles.urgencyButtonText,
                    { color: getUrgencyColor(level) },
                    newRequest.urgency === level && { color: '#FFFFFF' }
                  ]}>
                    {level}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputContainer}>
            <User size={20} color={colors.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Contact Person"
              placeholderTextColor={colors.textSecondary}
              value={newRequest.contactPerson}
              onChangeText={(text) => setNewRequest(prev => ({ ...prev, contactPerson: text }))}
            />
          </View>

          <View style={styles.inputContainer}>
            <Phone size={20} color={colors.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Contact Phone"
              placeholderTextColor={colors.textSecondary}
              value={newRequest.contactPhone}
              onChangeText={(text) => setNewRequest(prev => ({ ...prev, contactPhone: text }))}
              keyboardType="phone-pad"
            />
          </View>

          <TouchableOpacity 
            style={styles.submitButton} 
            onPress={handleCreateRequest}
          >
            <CheckCircle size={20} color="#FFFFFF" />
            <Text style={styles.submitButtonText}>Create Request</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>How to Create a Request</Text>
          <Text style={styles.infoText}>• Fill in patient details accurately</Text>
          <Text style={styles.infoText}>• Select the correct blood group</Text>
          <Text style={styles.infoText}>• Specify urgency level</Text>
          <Text style={styles.infoText}>• Provide valid contact information</Text>
          <Text style={styles.infoText}>• We'll notify nearby donors immediately</Text>
        </View>

        <View style={styles.urgentCasesSection}>
          <Text style={styles.urgentTitle}>Current Urgent Cases</Text>
          {getUrgentCases().map((request) => (
            <View key={request.id} style={styles.urgentCase}>
              <View style={styles.urgentCaseInfo}>
                <Text style={styles.urgentCaseName}>{request.patientName}</Text>
                <Text style={styles.urgentCaseDetails}>
                  {request.bloodGroup} • {request.hospitalName}
                </Text>
              </View>
              <View style={[styles.urgentBadge, { backgroundColor: colors.error }]}>
                <Text style={styles.urgentBadgeText}>URGENT</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
} 