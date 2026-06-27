import subprocess

def deploy():
    salt = "0000000000000000000000000000000000000000000000000000000000000999"
    cmd = [
        "stellar", "contract", "deploy",
        "--wasm", r"c:\Project\stellar-hackathon\contracts\target\wasm32v1-none\release\escrow.wasm",
        "--source", "deployer2",
        "--network", "testnet",
        "--salt", salt
    ]
    result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    out = result.stdout.decode('utf-8', 'ignore')
    
    # Write full output to a file without any truncation
    with open("full_output.txt", "w", encoding="utf-8") as f:
        f.write(out)
    
    # Try to find the ID using regex in the Python script
    import re
    matches = re.findall(r'C[A-Z0-9]{55}', out)
    if matches:
        with open("id_found.txt", "w") as f:
            f.write(matches[0])
        print(f"ID_CAPTURED:{matches[0]}")
    else:
        print("ID_NOT_FOUND_IN_OUTPUT")

if __name__ == "__main__":
    deploy()
