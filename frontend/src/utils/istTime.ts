// IST Time Utility - Centralized Indian Standard Time formatting
// Use this throughout the application for consistent IST display

export interface ISTTimeDisplay {
  time: string;
  date: string;
  fullDateTime: string;
}

/**
 * Format date/time to Indian Standard Time (IST)
 * @param date - Date object or ISO string
 * @returns Formatted IST time string (e.g., "08:26 AM")
 */
export const formatISTTime = (date: Date | string): string => {
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    // Check if the date is in UTC format (from backend) or local time
    // Backend sends UTC timestamps, so we need to convert them to IST
    const isUTC = typeof date === 'string' && date.includes('T') && (date.includes('Z') || date.includes('+'));
    
    let istTime: Date;
    
    if (isUTC || typeof date === 'string') {
      // Convert UTC to IST by adding 5:30 hours
      const utcTime = dateObj.getTime();
      const istOffset = 5.5 * 60 * 60 * 1000; // 5.5 hours in milliseconds
      istTime = new Date(utcTime + istOffset);
    } else {
      // For local Date objects, assume they're already in the correct timezone
      istTime = dateObj;
    }
    
    // Use reliable formatting instead of toLocaleTimeString
    const hours = istTime.getHours();
    const minutes = istTime.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12; // Convert 0 to 12
    const displayMinutes = minutes.toString().padStart(2, '0');
    
    const result = `${displayHours}:${displayMinutes} ${ampm}`;
    
    console.log('IST Time Conversion:', {
      input: date,
      inputDateObj: dateObj,
      isUTC: isUTC,
      istTime: istTime,
      result: result,
      hours: hours,
      minutes: minutes,
      ampm: ampm
    });
    
    return result;
  } catch (error) {
    console.error('Error formatting IST time:', error);
    // Fallback to simple formatting
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const hours = dateObj.getHours();
    const minutes = dateObj.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes.toString().padStart(2, '0');
    return `${displayHours}:${displayMinutes} ${ampm}`;
  }
};

/**
 * Format date to Indian Standard Time (IST)
 * @param date - Date object or ISO string
 * @returns Formatted IST date string (e.g., "27 Jan 2026")
 */
export const formatISTDate = (date: Date | string): string => {
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    // Check if the date is in UTC format (from backend) or local time
    const isUTC = typeof date === 'string' && date.includes('T') && (date.includes('Z') || date.includes('+'));
    
    let istTime: Date;
    
    if (isUTC || typeof date === 'string') {
      // Convert UTC to IST by adding 5:30 hours
      const utcTime = dateObj.getTime();
      const istOffset = 5.5 * 60 * 60 * 1000;
      istTime = new Date(utcTime + istOffset);
    } else {
      // For local Date objects, assume they're already in the correct timezone
      istTime = dateObj;
    }
    
    // Use reliable formatting instead of toLocaleDateString
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = istTime.getDate();
    const month = months[istTime.getMonth()];
    const year = istTime.getFullYear();
    
    const result = `${day} ${month} ${year}`;
    
    console.log('IST Date Conversion:', {
      input: date,
      isUTC: isUTC,
      result: result,
      day: day,
      month: month,
      year: year
    });
    
    return result;
  } catch (error) {
    console.error('Error formatting IST date:', error);
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = dateObj.getDate();
    const month = months[dateObj.getMonth()];
    const year = dateObj.getFullYear();
    return `${day} ${month} ${year}`;
  }
};

/**
 * Get complete IST time display object
 * @param date - Date object or ISO string
 * @returns ISTTimeDisplay object with time, date, and full datetime
 */
export const getISTDisplay = (date: Date | string): ISTTimeDisplay => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  // Manual IST calculation
  const utcTime = dateObj.getTime();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istTime = new Date(utcTime + istOffset);
  
  // Use reliable formatting
  const hours = istTime.getHours();
  const minutes = istTime.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  const displayMinutes = minutes.toString().padStart(2, '0');
  
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = istTime.getDate();
  const month = months[istTime.getMonth()];
  const year = istTime.getFullYear();
  
  return {
    time: `${displayHours}:${displayMinutes} ${ampm}`,
    date: `${day} ${month} ${year}`,
    fullDateTime: `${day} ${month} ${year}, ${displayHours}:${displayMinutes} ${ampm}`
  };
};

/**
 * Get current IST time
 * @returns Current IST time string
 */
export const getCurrentISTTime = (): string => {
  return formatISTTime(new Date());
};

/**
 * Get current IST date
 * @returns Current IST date string
 */
export const getCurrentISTDate = (): string => {
  return formatISTDate(new Date());
};

/**
 * Get current IST date and time
 * @returns Current IST date and time string
 */
export const getCurrentISTDateTime = (): string => {
  const now = new Date();
  const utcTime = now.getTime();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istTime = new Date(utcTime + istOffset);
  
  // Use reliable formatting
  const hours = istTime.getHours();
  const minutes = istTime.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  const displayMinutes = minutes.toString().padStart(2, '0');
  
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = istTime.getDate();
  const month = months[istTime.getMonth()];
  const year = istTime.getFullYear();
  
  return `${day} ${month} ${year}, ${displayHours}:${displayMinutes} ${ampm}`;
};

/**
 * Calculate dynamic estimated time based on order status
 * @param order - Order object with status and timestamps
 * @param currentTime - Current time for calculations
 * @returns Dynamic estimated time string
 */
export const calculateDynamicEstimatedTime = (order: any, currentTime: Date): string => {
  const createdAt = new Date(order.createdAt);
  
  if (order.status === 'completed') {
    return 'Completed';
  }
  
  if (order.status === 'ready') {
    return 'Ready for pickup';
  }
  
  if (order.status === 'preparing') {
    // For preparing orders, calculate remaining time
    const startedAt = order.startedPreparationAt ? new Date(order.startedPreparationAt) : createdAt;
    const elapsedMinutes = Math.floor((currentTime.getTime() - startedAt.getTime()) / (1000 * 60));
    const basePrepTime = order.estimatedTime || 15; // Default 15 minutes
    const remainingMinutes = Math.max(0, basePrepTime - elapsedMinutes);
    
    if (remainingMinutes <= 0) {
      return 'Almost ready';
    } else if (remainingMinutes <= 2) {
      return `${remainingMinutes} min`;
    } else {
      return `~${remainingMinutes} min`;
    }
  }
  
  if (order.status === 'pending') {
    // For pending orders, calculate wait time including queue
    const baseWaitTime = order.estimatedTime || 20; // Default 20 minutes
    const queueDelay = (order.queuePosition || 1) * 5; // 5 minutes per position in queue
    const totalWaitTime = baseWaitTime + queueDelay;
    
    return `~${totalWaitTime} min`;
  }
  
  return 'Calculating...';
};

/**
 * Get time display based on order status with IST formatting
 * @param order - Order object
 * @param currentTime - Current time
 * @returns Time display object with IST formatted times
 */
export const getOrderTimeDisplay = (order: any, currentTime: Date) => {
  const { status, createdAt, startedPreparationAt, readyAt, completedAt } = order;
  
  let timeToUse: Date;
  let label: string;
  
  if (status === 'completed') {
    timeToUse = completedAt ? new Date(completedAt) : new Date(createdAt);
    label = 'Completed';
  } else if (status === 'ready') {
    timeToUse = readyAt ? new Date(readyAt) : new Date(createdAt);
    label = 'Ready';
  } else if (status === 'preparing') {
    timeToUse = startedPreparationAt ? new Date(startedPreparationAt) : new Date(createdAt);
    label = 'Started';
  } else {
    timeToUse = new Date(createdAt);
    label = 'Ordered';
  }
  
  return {
    time: formatISTTime(timeToUse),
    date: formatISTDate(timeToUse),
    label: label,
    estimatedTime: calculateDynamicEstimatedTime(order, currentTime),
    rawTime: timeToUse.toISOString()
  };
};
