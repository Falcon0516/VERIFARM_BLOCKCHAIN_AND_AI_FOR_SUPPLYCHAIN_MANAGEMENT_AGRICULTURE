import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Radii } from '../../theme';

interface TimelineStepProps {
  title: string;
  subtitle?: string;
  date?: string;
  status: 'PENDING' | 'ACTIVE' | 'COMPLETED' | 'ERROR';
  isFirst?: boolean;
  isLast?: boolean;
}

export default function TimelineStep({
  title,
  subtitle,
  date,
  status,
  isFirst = false,
  isLast = false,
}: TimelineStepProps) {
  
  const getStatusColor = () => {
    switch (status) {
      case 'COMPLETED': return Colors.greenPrimary;
      case 'ACTIVE': return Colors.blue;
      case 'ERROR': return Colors.red;
      case 'PENDING': default: return Colors.border;
    }
  };

  const statusColor = getStatusColor();

  return (
    <View style={styles.container}>
      {/* Timeline Line */}
      <View style={styles.lineContainer}>
        {!isFirst && <View style={[styles.lineTop, status === 'COMPLETED' ? { backgroundColor: Colors.greenPrimary } : { backgroundColor: Colors.border }]} />}
        
        <View style={[styles.dot, { borderColor: statusColor, backgroundColor: status === 'COMPLETED' ? Colors.greenPrimary : Colors.white }]}>
          {status === 'COMPLETED' && <Ionicons name="checkmark" size={12} color={Colors.white} />}
          {status === 'ERROR' && <Ionicons name="close" size={12} color={Colors.red} />}
        </View>
        
        {!isLast && <View style={[styles.lineBottom, { backgroundColor: Colors.border }]} />}
      </View>

      {/* Content */}
      <View style={[styles.content, isLast && styles.contentLast]}>
        <View style={styles.headerRow}>
          <Text style={[styles.title, status === 'ACTIVE' && styles.titleActive]}>{title}</Text>
          {date && <Text style={styles.date}>{date}</Text>}
        </View>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
  },
  lineContainer: {
    width: 30,
    alignItems: 'center',
  },
  lineTop: {
    width: 2,
    height: 16,
  },
  lineBottom: {
    flex: 1,
    width: 2,
    minHeight: 24,
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
    backgroundColor: Colors.white,
  },
  content: {
    flex: 1,
    paddingTop: 12,
    paddingBottom: 24,
    paddingLeft: 8,
  },
  contentLast: {
    paddingBottom: 0,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.textPrimary,
  },
  titleActive: {
    color: Colors.blue,
  },
  date: {
    fontSize: Typography.size.xs,
    color: Colors.textSecondary,
  },
  subtitle: {
    fontSize: Typography.size.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});
