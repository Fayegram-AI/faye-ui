const nextConfig = {
    transpilePackages: ['@fayegram-ai/faye-ui'],
    webpack(config) {
        // Resolve .js imports in the fixture to their TypeScript files.
        config.resolve.extensionAlias = { ...config.resolve.extensionAlias, '.js': ['.ts', '.tsx', '.js'] };
        return config;
    },
};
export default nextConfig;
