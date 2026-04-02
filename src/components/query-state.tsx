import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';

type QueryStateVariant = 'loading' | 'error' | 'empty';

interface QueryStateProps {
    title: string;
    message: string;
    variant: QueryStateVariant;
    retryLabel?: string;
    onRetry?: () => void;
    containerStyle?: ViewStyle;
}

export function QueryState({
    title,
    message,
    variant,
    retryLabel = 'Try Again',
    onRetry,
    containerStyle,
}: QueryStateProps) {
    const isError = variant === 'error';

    return (
        <View style={[styles.container, containerStyle]}>
            <Text style={styles.title}>{title}</Text>
            <Text style={isError ? styles.errorText : styles.message}>{message}</Text>
            {isError && onRetry ? (
                <Pressable style={styles.retryButton} onPress={onRetry}>
                    <Text style={styles.retryText}>{retryLabel}</Text>
                </Pressable>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        paddingHorizontal: 16,
        backgroundColor: '#F5F6F8',
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#131A22',
        textAlign: 'center',
    },
    message: {
        color: '#5E6878',
        textAlign: 'center',
    },
    errorText: {
        color: '#B42318',
        textAlign: 'center',
    },
    retryButton: {
        marginTop: 8,
        backgroundColor: '#2A6EF0',
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    retryText: {
        color: '#FFFFFF',
        fontWeight: '600',
    },
});
