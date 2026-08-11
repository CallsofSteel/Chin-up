use anchor_lang::prelude::*;

pub const CONFIG_SEED: &[u8] = b"config";
pub const USER_ENTRY_SEED: &[u8] = b"user-entry";

declare_id!("YourProgramIdHere11111111111111111111111111111");

#[program]
mod phoenix_clean {
    use super::*;

    pub fn init(ctx: Context<Init>, fee_bps: u16, treasury: Pubkey) -> Result<()> {
        require!(fee_bps <= 10_000, PhoenixError::InvalidFeeBps);

        let config = &mut ctx.accounts.config;
        require!(
            !config.is_initialized,
            PhoenixError::ConfigAlreadyInitialized
        );

        config.is_initialized = true;
        config.admin = ctx.accounts.admin.key();
        config.treasury = treasury;
        config.fee_bps = fee_bps;
        Ok(())
    }

    pub fn record_cleanup(
        ctx: Context<RecordCleanup>,
        actions: u64,
        proof: [u8; 32],
    ) -> Result<()> {
        require!(actions > 0, PhoenixError::ZeroActions);

        let user_entry = &mut ctx.accounts.user_entry;
        let clock = Clock::get()?;

        if user_entry.entries == 0 {
            user_entry.user = ctx.accounts.user.key();
        }

        user_entry.entries = user_entry
            .entries
            .checked_add(actions)
            .ok_or(PhoenixError::NumericalOverflow)?;
        user_entry.last_update = clock.unix_timestamp;
        user_entry.last_proof = proof;

        Ok(())
    }
}

#[derive(Accounts)]
pub struct Init<'info> {
    #[account(mut, signer)]
    pub admin: Signer<'info>,
    #[account(
        init,
        payer = admin,
        seeds = [CONFIG_SEED],
        bump,
        space = 8 + Config::INIT_SPACE,
    )]
    pub config: Account<'info, Config>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct RecordCleanup<'info> {
    #[account(seeds = [CONFIG_SEED], bump, has_one = treasury)]
    pub config: Account<'info, Config>,
    #[account(mut)]
    pub user: Signer<'info>,
    /// CHECK: validated by has_one constraint above
    #[account(mut)]
    pub treasury: UncheckedAccount<'info>,
    #[account(
        init_if_needed,
        payer = user,
        seeds = [USER_ENTRY_SEED, user.key().as_ref()],
        bump,
        space = 8 + UserEntry::INIT_SPACE,
    )]
    pub user_entry: Account<'info, UserEntry>,
    pub system_program: Program<'info, System>,
}

#[account]
#[derive(InitSpace)]
pub struct Config {
    pub is_initialized: bool,
    pub admin: Pubkey,
    pub treasury: Pubkey,
    pub fee_bps: u16,
}

#[account]
#[derive(InitSpace)]
pub struct UserEntry {
    pub user: Pubkey,
    pub entries: u64,
    pub last_update: i64,
    pub last_proof: [u8; 32],
}

#[error_code]
pub enum PhoenixError {
    #[msg("Config account already initialized")]
    ConfigAlreadyInitialized,
    #[msg("Fee basis points must be <= 10000")]
    InvalidFeeBps,
    #[msg("Number of actions must be greater than zero")]
    ZeroActions,
    #[msg("Numerical overflow")]
    NumericalOverflow,
}
